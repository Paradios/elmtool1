-- Contacts support for entity dossier/task linking.
-- Adds tasks.contact_ids + contacts table with team-scoped RLS.

alter table public.tasks
  add column if not exists contact_ids text[] not null default '{}'::text[];

create table if not exists public.contacts (
  id text primary key,
  team_id uuid not null references public.teams(id) on delete cascade default public.current_team_id(),
  name text not null default '',
  role text not null default '',
  entity_id text references public.entities(id) on delete set null,
  phone text not null default '',
  email text not null default '',
  notes text not null default '',
  tags text[] not null default '{}',
  deleted_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_contacts_team_active
  on public.contacts(team_id)
  where deleted_at is null;

create index if not exists idx_contacts_entity_active
  on public.contacts(entity_id)
  where deleted_at is null;

drop trigger if exists trg_contacts_updated_at on public.contacts;
create trigger trg_contacts_updated_at
before update on public.contacts
for each row execute function public.set_updated_at();

alter table public.contacts enable row level security;

drop policy if exists contacts_select_team on public.contacts;
drop policy if exists contacts_insert_team on public.contacts;
drop policy if exists contacts_update_team on public.contacts;

create policy contacts_select_team on public.contacts
for select to authenticated
using (deleted_at is null and public.is_team_member(team_id));

create policy contacts_insert_team on public.contacts
for insert to authenticated
with check (public.is_team_member(team_id) and deleted_at is null);

create policy contacts_update_team on public.contacts
for update to authenticated
using (public.is_team_member(team_id))
with check (public.is_team_member(team_id));

grant select, insert, update on public.contacts to authenticated;
