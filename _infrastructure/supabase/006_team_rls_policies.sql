-- Team-scoped RLS policies + soft-delete access model

alter table public.entities enable row level security;
alter table public.partners enable row level security;
alter table public.sectors enable row level security;
alter table public.tasks enable row level security;
alter table public.assignments enable row level security;
alter table public.knowledge_base enable row level security;
alter table public.teams enable row level security;
alter table public.user_profiles enable row level security;
alter table public.team_members enable row level security;
alter table public.audit_events enable row level security;

drop policy if exists entities_auth_all on public.entities;
drop policy if exists entities_select_team on public.entities;
drop policy if exists entities_insert_team on public.entities;
drop policy if exists entities_update_team on public.entities;
create policy entities_select_team on public.entities
for select to authenticated
using (deleted_at is null and public.is_team_member(team_id));
create policy entities_insert_team on public.entities
for insert to authenticated
with check (public.is_team_member(team_id) and deleted_at is null);
create policy entities_update_team on public.entities
for update to authenticated
using (public.is_team_member(team_id))
with check (public.is_team_member(team_id));

drop policy if exists partners_auth_all on public.partners;
drop policy if exists partners_select_team on public.partners;
drop policy if exists partners_insert_team on public.partners;
drop policy if exists partners_update_team on public.partners;
create policy partners_select_team on public.partners
for select to authenticated
using (deleted_at is null and public.is_team_member(team_id));
create policy partners_insert_team on public.partners
for insert to authenticated
with check (public.is_team_member(team_id) and deleted_at is null);
create policy partners_update_team on public.partners
for update to authenticated
using (public.is_team_member(team_id))
with check (public.is_team_member(team_id));

drop policy if exists sectors_auth_all on public.sectors;
drop policy if exists sectors_select_team on public.sectors;
drop policy if exists sectors_insert_team on public.sectors;
drop policy if exists sectors_update_team on public.sectors;
create policy sectors_select_team on public.sectors
for select to authenticated
using (deleted_at is null and public.is_team_member(team_id));
create policy sectors_insert_team on public.sectors
for insert to authenticated
with check (public.is_team_member(team_id) and deleted_at is null);
create policy sectors_update_team on public.sectors
for update to authenticated
using (public.is_team_member(team_id))
with check (public.is_team_member(team_id));

drop policy if exists tasks_auth_all on public.tasks;
drop policy if exists tasks_select_team on public.tasks;
drop policy if exists tasks_insert_team on public.tasks;
drop policy if exists tasks_update_team on public.tasks;
create policy tasks_select_team on public.tasks
for select to authenticated
using (deleted_at is null and public.is_team_member(team_id));
create policy tasks_insert_team on public.tasks
for insert to authenticated
with check (public.is_team_member(team_id) and deleted_at is null);
create policy tasks_update_team on public.tasks
for update to authenticated
using (public.is_team_member(team_id))
with check (public.is_team_member(team_id));

drop policy if exists assignments_auth_all on public.assignments;
drop policy if exists assignments_select_team on public.assignments;
drop policy if exists assignments_insert_team on public.assignments;
drop policy if exists assignments_update_team on public.assignments;
create policy assignments_select_team on public.assignments
for select to authenticated
using (deleted_at is null and public.is_team_member(team_id));
create policy assignments_insert_team on public.assignments
for insert to authenticated
with check (public.is_team_member(team_id) and deleted_at is null);
create policy assignments_update_team on public.assignments
for update to authenticated
using (public.is_team_member(team_id))
with check (public.is_team_member(team_id));

drop policy if exists knowledge_base_auth_all on public.knowledge_base;
drop policy if exists knowledge_base_select_team on public.knowledge_base;
drop policy if exists knowledge_base_insert_team on public.knowledge_base;
drop policy if exists knowledge_base_update_team on public.knowledge_base;
create policy knowledge_base_select_team on public.knowledge_base
for select to authenticated
using (deleted_at is null and public.is_team_member(team_id));
create policy knowledge_base_insert_team on public.knowledge_base
for insert to authenticated
with check (public.is_team_member(team_id) and deleted_at is null);
create policy knowledge_base_update_team on public.knowledge_base
for update to authenticated
using (public.is_team_member(team_id))
with check (public.is_team_member(team_id));

drop policy if exists teams_select_member on public.teams;
drop policy if exists teams_insert_creator on public.teams;
drop policy if exists teams_update_admin on public.teams;
create policy teams_select_member on public.teams
for select to authenticated
using (public.is_team_member(id));
create policy teams_insert_creator on public.teams
for insert to authenticated
with check (created_by = auth.uid());
create policy teams_update_admin on public.teams
for update to authenticated
using (public.can_manage_team(id))
with check (public.can_manage_team(id));

drop policy if exists user_profiles_select_own on public.user_profiles;
drop policy if exists user_profiles_insert_own on public.user_profiles;
drop policy if exists user_profiles_update_own on public.user_profiles;
create policy user_profiles_select_own on public.user_profiles
for select to authenticated
using (user_id = auth.uid());
create policy user_profiles_insert_own on public.user_profiles
for insert to authenticated
with check (user_id = auth.uid());
create policy user_profiles_update_own on public.user_profiles
for update to authenticated
using (user_id = auth.uid())
with check (
  user_id = auth.uid()
  and (current_team_id is null or public.is_team_member(current_team_id))
);

drop policy if exists team_members_select_member on public.team_members;
drop policy if exists team_members_insert_manage on public.team_members;
drop policy if exists team_members_update_manage on public.team_members;
drop policy if exists team_members_delete_manage on public.team_members;
create policy team_members_select_member on public.team_members
for select to authenticated
using (public.is_team_member(team_id));
create policy team_members_insert_manage on public.team_members
for insert to authenticated
with check (public.can_manage_team(team_id));
create policy team_members_update_manage on public.team_members
for update to authenticated
using (public.can_manage_team(team_id))
with check (public.can_manage_team(team_id));
create policy team_members_delete_manage on public.team_members
for delete to authenticated
using (public.can_manage_team(team_id));

drop policy if exists audit_events_select_team on public.audit_events;
drop policy if exists audit_events_insert_team on public.audit_events;
create policy audit_events_select_team on public.audit_events
for select to authenticated
using (public.is_team_member(team_id));
create policy audit_events_insert_team on public.audit_events
for insert to authenticated
with check (
  public.is_team_member(team_id)
  and actor_user_id = auth.uid()
);

