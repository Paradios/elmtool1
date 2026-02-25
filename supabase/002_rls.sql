-- Baseline RLS policies for Project Tracker
-- Tighten these after user/team model is finalized.

alter table public.entities enable row level security;
alter table public.partners enable row level security;
alter table public.sectors enable row level security;
alter table public.tasks enable row level security;
alter table public.assignments enable row level security;
alter table public.knowledge_base enable row level security;

drop policy if exists entities_auth_all on public.entities;
create policy entities_auth_all
on public.entities
for all
to anon, authenticated
using (true)
with check (true);

drop policy if exists partners_auth_all on public.partners;
create policy partners_auth_all
on public.partners
for all
to anon, authenticated
using (true)
with check (true);

drop policy if exists sectors_auth_all on public.sectors;
create policy sectors_auth_all
on public.sectors
for all
to anon, authenticated
using (true)
with check (true);

drop policy if exists tasks_auth_all on public.tasks;
create policy tasks_auth_all
on public.tasks
for all
to anon, authenticated
using (true)
with check (true);

drop policy if exists assignments_auth_all on public.assignments;
create policy assignments_auth_all
on public.assignments
for all
to anon, authenticated
using (true)
with check (true);

drop policy if exists knowledge_base_auth_all on public.knowledge_base;
create policy knowledge_base_auth_all
on public.knowledge_base
for all
to anon, authenticated
using (true)
with check (true);
