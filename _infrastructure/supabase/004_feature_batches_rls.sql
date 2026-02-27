-- Feature batches RLS extension
-- Enables anon/authenticated access for the knowledge base table.

alter table public.knowledge_base enable row level security;

drop policy if exists knowledge_base_auth_all on public.knowledge_base;
create policy knowledge_base_auth_all
on public.knowledge_base
for all
to anon, authenticated
using (true)
with check (true);

