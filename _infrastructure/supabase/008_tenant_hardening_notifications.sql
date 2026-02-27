-- Tenant-safe conflict targets + notifications center.
-- Adds team-scoped unique indexes used by app upserts and creates notifications table.

create unique index if not exists ux_entities_team_id_id on public.entities(team_id, id);
create unique index if not exists ux_partners_team_id_id on public.partners(team_id, id);
create unique index if not exists ux_sectors_team_id_key on public.sectors(team_id, key);
create unique index if not exists ux_tasks_team_id_id on public.tasks(team_id, id);
create unique index if not exists ux_assignments_team_id_id on public.assignments(team_id, id);
create unique index if not exists ux_knowledge_base_team_id_id on public.knowledge_base(team_id, id);
create unique index if not exists ux_contacts_team_id_id on public.contacts(team_id, id);

create table if not exists public.notifications (
  id text primary key,
  team_id uuid not null references public.teams(id) on delete cascade default public.current_team_id(),
  kind text not null default 'system',
  source text not null default 'system' check (source in ('system', 'manual')),
  severity text not null default 'info' check (severity in ('info', 'warning', 'critical')),
  status text not null default 'unread' check (status in ('unread', 'read', 'dismissed')),
  title text not null default '',
  message text not null default '',
  entity_type text,
  entity_id text,
  task_id text references public.tasks(id) on delete cascade,
  due_at timestamptz,
  read_at timestamptz,
  payload jsonb not null default '{}'::jsonb,
  dedupe_key text,
  deleted_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_notifications_team_status on public.notifications(team_id, status, created_at desc)
  where deleted_at is null;
create index if not exists idx_notifications_team_due on public.notifications(team_id, due_at asc)
  where deleted_at is null;
create unique index if not exists ux_notifications_team_id_id on public.notifications(team_id, id);
create unique index if not exists ux_notifications_team_dedupe on public.notifications(team_id, dedupe_key)
  where dedupe_key is not null and deleted_at is null;

drop trigger if exists trg_notifications_updated_at on public.notifications;
create trigger trg_notifications_updated_at
before update on public.notifications
for each row execute function public.set_updated_at();

alter table public.notifications enable row level security;

drop policy if exists notifications_select_team on public.notifications;
drop policy if exists notifications_insert_team on public.notifications;
drop policy if exists notifications_update_team on public.notifications;

create policy notifications_select_team on public.notifications
for select to authenticated
using (deleted_at is null and public.is_team_member(team_id));

create policy notifications_insert_team on public.notifications
for insert to authenticated
with check (public.is_team_member(team_id) and deleted_at is null);

create policy notifications_update_team on public.notifications
for update to authenticated
using (public.is_team_member(team_id))
with check (public.is_team_member(team_id));

grant select, insert, update on public.notifications to authenticated;
