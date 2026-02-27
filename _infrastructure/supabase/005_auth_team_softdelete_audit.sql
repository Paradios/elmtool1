-- Auth + team model, soft deletes, and audit events

create extension if not exists pgcrypto;

create table if not exists public.teams (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  created_by uuid not null default auth.uid(),
  created_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.user_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  current_team_id uuid references public.teams(id) on delete set null,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.team_members (
  team_id uuid not null references public.teams(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null default 'member' check (role in ('owner', 'admin', 'member')),
  invited_by uuid,
  created_at timestamptz not null default timezone('utc', now()),
  primary key (team_id, user_id)
);

create table if not exists public.audit_events (
  id uuid primary key default gen_random_uuid(),
  team_id uuid not null references public.teams(id) on delete cascade,
  actor_user_id uuid not null default auth.uid(),
  entity_type text not null,
  entity_id text not null,
  action text not null,
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_team_members_user on public.team_members(user_id);
create index if not exists idx_audit_events_team_created on public.audit_events(team_id, created_at desc);

drop trigger if exists trg_user_profiles_updated_at on public.user_profiles;
create trigger trg_user_profiles_updated_at
before update on public.user_profiles
for each row execute function public.set_updated_at();

create or replace function public.current_team_id()
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select up.current_team_id
  from public.user_profiles up
  where up.user_id = auth.uid()
  limit 1
$$;

create or replace function public.is_team_member(target_team_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.team_members tm
    where tm.team_id = target_team_id
      and tm.user_id = auth.uid()
  )
$$;

create or replace function public.can_manage_team(target_team_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.team_members tm
    where tm.team_id = target_team_id
      and tm.user_id = auth.uid()
      and tm.role in ('owner', 'admin')
  )
$$;

alter table public.entities
  add column if not exists team_id uuid references public.teams(id) on delete cascade,
  add column if not exists deleted_at timestamptz;

alter table public.partners
  add column if not exists team_id uuid references public.teams(id) on delete cascade,
  add column if not exists deleted_at timestamptz;

alter table public.sectors
  add column if not exists team_id uuid references public.teams(id) on delete cascade,
  add column if not exists deleted_at timestamptz;

alter table public.tasks
  add column if not exists team_id uuid references public.teams(id) on delete cascade,
  add column if not exists deleted_at timestamptz;

alter table public.assignments
  add column if not exists team_id uuid references public.teams(id) on delete cascade,
  add column if not exists deleted_at timestamptz;

alter table public.knowledge_base
  add column if not exists team_id uuid references public.teams(id) on delete cascade,
  add column if not exists deleted_at timestamptz;

alter table public.entities alter column team_id set default public.current_team_id();
alter table public.partners alter column team_id set default public.current_team_id();
alter table public.sectors alter column team_id set default public.current_team_id();
alter table public.tasks alter column team_id set default public.current_team_id();
alter table public.assignments alter column team_id set default public.current_team_id();
alter table public.knowledge_base alter column team_id set default public.current_team_id();

create index if not exists idx_entities_team_active on public.entities(team_id) where deleted_at is null;
create index if not exists idx_partners_team_active on public.partners(team_id) where deleted_at is null;
create index if not exists idx_sectors_team_active on public.sectors(team_id) where deleted_at is null;
create index if not exists idx_tasks_team_active on public.tasks(team_id) where deleted_at is null;
create index if not exists idx_assignments_team_active on public.assignments(team_id) where deleted_at is null;
create index if not exists idx_kb_team_active on public.knowledge_base(team_id) where deleted_at is null;

create or replace function public.bootstrap_team(team_name text default 'Main Team')
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
  resolved_team uuid;
begin
  if uid is null then
    raise exception 'Not authenticated';
  end if;

  insert into public.user_profiles(user_id)
  values (uid)
  on conflict (user_id) do nothing;

  select up.current_team_id
  into resolved_team
  from public.user_profiles up
  where up.user_id = uid;

  if resolved_team is null then
    select tm.team_id
    into resolved_team
    from public.team_members tm
    where tm.user_id = uid
    order by tm.created_at asc
    limit 1;
  end if;

  if resolved_team is null then
    insert into public.teams(name, created_by)
    values (coalesce(nullif(trim(team_name), ''), 'Main Team'), uid)
    returning id into resolved_team;

    insert into public.team_members(team_id, user_id, role, invited_by)
    values (resolved_team, uid, 'owner', uid)
    on conflict (team_id, user_id) do update
      set role = excluded.role;
  end if;

  update public.user_profiles
  set current_team_id = resolved_team
  where user_id = uid;

  update public.entities set team_id = resolved_team where team_id is null;
  update public.partners set team_id = resolved_team where team_id is null;
  update public.sectors set team_id = resolved_team where team_id is null;
  update public.tasks set team_id = resolved_team where team_id is null;
  update public.assignments set team_id = resolved_team where team_id is null;
  update public.knowledge_base set team_id = resolved_team where team_id is null;

  return resolved_team;
end;
$$;

create or replace function public.add_team_member_by_email(member_email text, member_role text default 'member')
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
  team_id uuid;
  target_user uuid;
  normalized_role text := lower(coalesce(member_role, 'member'));
begin
  if uid is null then
    return jsonb_build_object('ok', false, 'reason', 'not_authenticated');
  end if;

  if normalized_role not in ('owner', 'admin', 'member') then
    return jsonb_build_object('ok', false, 'reason', 'invalid_role');
  end if;

  select up.current_team_id
  into team_id
  from public.user_profiles up
  where up.user_id = uid;

  if team_id is null then
    return jsonb_build_object('ok', false, 'reason', 'no_current_team');
  end if;

  if not public.can_manage_team(team_id) then
    return jsonb_build_object('ok', false, 'reason', 'not_allowed');
  end if;

  select u.id
  into target_user
  from auth.users u
  where lower(u.email) = lower(member_email)
  order by u.created_at desc
  limit 1;

  if target_user is null then
    return jsonb_build_object('ok', false, 'reason', 'user_not_found');
  end if;

  insert into public.user_profiles(user_id)
  values (target_user)
  on conflict (user_id) do nothing;

  insert into public.team_members(team_id, user_id, role, invited_by)
  values (team_id, target_user, normalized_role, uid)
  on conflict (team_id, user_id) do update
    set role = excluded.role,
        invited_by = excluded.invited_by;

  update public.user_profiles
  set current_team_id = coalesce(current_team_id, team_id)
  where user_id = target_user;

  return jsonb_build_object(
    'ok', true,
    'team_id', team_id,
    'user_id', target_user,
    'role', normalized_role
  );
end;
$$;

grant execute on function public.current_team_id() to authenticated;
grant execute on function public.is_team_member(uuid) to authenticated;
grant execute on function public.can_manage_team(uuid) to authenticated;
grant execute on function public.bootstrap_team(text) to authenticated;
grant execute on function public.add_team_member_by_email(text, text) to authenticated;

