-- Project Tracker base schema (matches current app.js data model)

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

create table if not exists public.entities (
  id text primary key,
  name text not null,
  tags text[] not null default '{}',
  notes_entries jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.partners (
  id text primary key,
  name text not null,
  tags text[] not null default '{}',
  capabilities text[] not null default '{}',
  notes_entries jsonb not null default '[]'::jsonb,
  qualification_flags jsonb not null default '{"ndaSigned":false,"evaluated":false,"approved":false}'::jsonb,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.sectors (
  key text primary key,
  label text not null,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.tasks (
  id text primary key,
  title text not null,
  category text not null default 'Task',
  status text not null default 'Now',
  entity_id text references public.entities(id) on delete set null,
  partner_id text references public.partners(id) on delete set null,
  due_date date,
  follow_up date,
  owner text,
  notes text,
  tags text[] not null default '{}',
  links text,
  checklist jsonb not null default '[]'::jsonb,
  notes_entries jsonb not null default '[]'::jsonb,
  expiry_date date,
  linked_task_ids text[] not null default '{}',
  template_type text,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint tasks_status_check check (status in ('Now', 'Waiting', 'Review', 'Done', 'On Hold'))
);

create table if not exists public.assignments (
  id text primary key,
  task_id text not null references public.tasks(id) on delete cascade,
  partner_id text not null references public.partners(id) on delete cascade,
  sector_key text not null references public.sectors(key) on delete restrict,
  role text not null default 'primary',
  status text not null default 'active',
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint assignments_role_check check (role in ('primary', 'backup')),
  constraint assignments_status_check check (status in ('active', 'inactive'))
);

create table if not exists public.knowledge_base (
  id text primary key,
  title text not null default '',
  content text not null default '',
  tags text[] not null default '{}',
  history jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create unique index if not exists ux_assignments_active_triplet
  on public.assignments (task_id, partner_id, sector_key, role)
  where status = 'active';

create index if not exists idx_tasks_status on public.tasks(status);
create index if not exists idx_tasks_entity on public.tasks(entity_id);
create index if not exists idx_tasks_partner on public.tasks(partner_id);
create index if not exists idx_tasks_due on public.tasks(due_date);
create index if not exists idx_tasks_follow_up on public.tasks(follow_up);
create index if not exists idx_tasks_expiry on public.tasks(expiry_date);
create index if not exists idx_tasks_template_type on public.tasks(template_type);

create index if not exists idx_assignments_task on public.assignments(task_id);
create index if not exists idx_assignments_partner on public.assignments(partner_id);
create index if not exists idx_assignments_sector on public.assignments(sector_key);

create index if not exists idx_knowledge_base_updated_at on public.knowledge_base(updated_at);

drop trigger if exists trg_entities_updated_at on public.entities;
create trigger trg_entities_updated_at
before update on public.entities
for each row execute function public.set_updated_at();

drop trigger if exists trg_partners_updated_at on public.partners;
create trigger trg_partners_updated_at
before update on public.partners
for each row execute function public.set_updated_at();

drop trigger if exists trg_sectors_updated_at on public.sectors;
create trigger trg_sectors_updated_at
before update on public.sectors
for each row execute function public.set_updated_at();

drop trigger if exists trg_tasks_updated_at on public.tasks;
create trigger trg_tasks_updated_at
before update on public.tasks
for each row execute function public.set_updated_at();

drop trigger if exists trg_assignments_updated_at on public.assignments;
create trigger trg_assignments_updated_at
before update on public.assignments
for each row execute function public.set_updated_at();

drop trigger if exists trg_knowledge_base_updated_at on public.knowledge_base;
create trigger trg_knowledge_base_updated_at
before update on public.knowledge_base
for each row execute function public.set_updated_at();
