-- Minister Dashboard Schema (Phase 1)
-- Tables: minister_access_scope, minister_projects, minister_milestones
-- Role: minister_viewer added to team_members role constraint

-- 1. Expand role constraint on team_members to include minister_viewer
alter table public.team_members
  drop constraint if exists team_members_role_check;

alter table public.team_members
  add constraint team_members_role_check
  check (role in ('owner', 'admin', 'member', 'minister_viewer'));

-- 1b. Update add_team_member_by_email to accept minister_viewer role
create or replace function public.add_team_member_by_email(member_email text, member_role text default 'member')
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
  current_team uuid;
  target_user uuid;
  normalized_role text := lower(coalesce(member_role, 'member'));
begin
  if uid is null then
    return jsonb_build_object('ok', false, 'reason', 'not_authenticated');
  end if;

  if normalized_role not in ('owner', 'admin', 'member', 'minister_viewer') then
    return jsonb_build_object('ok', false, 'reason', 'invalid_role');
  end if;

  select up.current_team_id
  into current_team
  from public.user_profiles up
  where up.user_id = uid;

  if current_team is null then
    return jsonb_build_object('ok', false, 'reason', 'no_current_team');
  end if;

  if not public.can_manage_team(current_team) then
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
  values (current_team, target_user, normalized_role, uid)
  on conflict (team_id, user_id) do update
    set role = excluded.role,
        invited_by = excluded.invited_by;

  update public.user_profiles
  set current_team_id = coalesce(user_profiles.current_team_id, current_team)
  where user_id = target_user;

  return jsonb_build_object(
    'ok', true,
    'team_id', current_team,
    'user_id', target_user,
    'role', normalized_role
  );
end;
$$;

-- 2. Minister access scope table
create table if not exists public.minister_access_scope (
  team_id uuid not null references public.teams(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  entity_id text not null,
  created_at timestamptz not null default timezone('utc', now()),
  created_by uuid not null default auth.uid(),
  primary key (team_id, user_id, entity_id)
);

create index if not exists idx_minister_scope_user on public.minister_access_scope(user_id);

-- 3. Minister projects (publish layer)
create table if not exists public.minister_projects (
  id uuid primary key default gen_random_uuid(),
  team_id uuid not null references public.teams(id) on delete cascade,
  entity_id text,
  source_task_id text,
  title text not null,
  progress_percent integer not null default 0 check (progress_percent >= 0 and progress_percent <= 100),
  dashboard_status text not null default 'On Track' check (dashboard_status in ('On Track', 'At Risk', 'Delayed', 'Completed')),
  achievement_summary text,
  next_step_summary text,
  next_milestone_name text,
  next_milestone_date date,
  decision_required boolean not null default false,
  decision_title text,
  decision_due_date date,
  decision_impact text,
  last_verified_at timestamptz,
  confidence text not null default 'estimated' check (confidence in ('verified', 'estimated')),
  publish_state text not null default 'draft' check (publish_state in ('draft', 'published', 'archived')),
  published_at timestamptz,
  published_by uuid,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  deleted_at timestamptz,
  constraint minister_projects_published_requires_entity
    check (publish_state <> 'published' or entity_id is not null),
  constraint minister_projects_decision_title_required
    check (not decision_required or decision_title is not null)
);

create index if not exists idx_minister_projects_team_entity on public.minister_projects(team_id, entity_id)
  where deleted_at is null;
create index if not exists idx_minister_projects_team_published on public.minister_projects(team_id, publish_state)
  where deleted_at is null and publish_state = 'published';
create index if not exists idx_minister_projects_source on public.minister_projects(team_id, source_task_id)
  where deleted_at is null;
create unique index if not exists ux_minister_projects_team_source_active
  on public.minister_projects(team_id, source_task_id)
  where deleted_at is null and source_task_id is not null;

drop trigger if exists trg_minister_projects_updated_at on public.minister_projects;
create trigger trg_minister_projects_updated_at
before update on public.minister_projects
for each row execute function public.set_updated_at();

-- 4. Minister milestones
create table if not exists public.minister_milestones (
  id uuid primary key default gen_random_uuid(),
  team_id uuid not null references public.teams(id) on delete cascade,
  project_id uuid not null references public.minister_projects(id) on delete cascade,
  name text not null,
  due_date date,
  status text not null default 'pending' check (status in ('pending', 'in_progress', 'completed')),
  public_note text,
  sort_order integer not null default 0,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  deleted_at timestamptz
);

create index if not exists idx_minister_milestones_project on public.minister_milestones(project_id)
  where deleted_at is null;

drop trigger if exists trg_minister_milestones_updated_at on public.minister_milestones;
create trigger trg_minister_milestones_updated_at
before update on public.minister_milestones
for each row execute function public.set_updated_at();

-- 5. Enable RLS
alter table public.minister_access_scope enable row level security;
alter table public.minister_projects enable row level security;
alter table public.minister_milestones enable row level security;

-- Grant access
grant select, insert, update, delete on public.minister_access_scope to authenticated;
grant select, insert, update on public.minister_projects to authenticated;
grant select, insert, update on public.minister_milestones to authenticated;
