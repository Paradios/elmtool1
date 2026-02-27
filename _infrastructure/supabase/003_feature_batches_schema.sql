-- Feature batches schema extension
-- Adds fields used by notes system, agreements workflow, engagement links,
-- partner qualification flags, and knowledge base persistence.

alter table public.entities
  add column if not exists notes_entries jsonb not null default '[]'::jsonb;

alter table public.partners
  add column if not exists notes_entries jsonb not null default '[]'::jsonb,
  add column if not exists qualification_flags jsonb not null default '{"ndaSigned":false,"evaluated":false,"approved":false}'::jsonb;

alter table public.tasks
  add column if not exists notes_entries jsonb not null default '[]'::jsonb,
  add column if not exists expiry_date date,
  add column if not exists linked_task_ids text[] not null default '{}',
  add column if not exists template_type text;

create table if not exists public.knowledge_base (
  id text primary key,
  title text not null default '',
  content text not null default '',
  tags text[] not null default '{}',
  history jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_tasks_expiry on public.tasks(expiry_date);
create index if not exists idx_tasks_template_type on public.tasks(template_type);
create index if not exists idx_knowledge_base_updated_at on public.knowledge_base(updated_at);

drop trigger if exists trg_knowledge_base_updated_at on public.knowledge_base;
create trigger trg_knowledge_base_updated_at
before update on public.knowledge_base
for each row execute function public.set_updated_at();

