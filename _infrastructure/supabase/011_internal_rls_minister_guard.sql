-- Internal RLS hardening for minister_viewer role.
-- Requires: 010_minister_dashboard_rls.sql (defines public.is_internal_team_member).

-- Core operational tables
drop policy if exists entities_select_team on public.entities;
drop policy if exists entities_insert_team on public.entities;
drop policy if exists entities_update_team on public.entities;
create policy entities_select_team on public.entities
for select to authenticated
using (deleted_at is null and public.is_internal_team_member(team_id));
create policy entities_insert_team on public.entities
for insert to authenticated
with check (public.is_internal_team_member(team_id) and deleted_at is null);
create policy entities_update_team on public.entities
for update to authenticated
using (public.is_internal_team_member(team_id))
with check (public.is_internal_team_member(team_id));

drop policy if exists partners_select_team on public.partners;
drop policy if exists partners_insert_team on public.partners;
drop policy if exists partners_update_team on public.partners;
create policy partners_select_team on public.partners
for select to authenticated
using (deleted_at is null and public.is_internal_team_member(team_id));
create policy partners_insert_team on public.partners
for insert to authenticated
with check (public.is_internal_team_member(team_id) and deleted_at is null);
create policy partners_update_team on public.partners
for update to authenticated
using (public.is_internal_team_member(team_id))
with check (public.is_internal_team_member(team_id));

drop policy if exists sectors_select_team on public.sectors;
drop policy if exists sectors_insert_team on public.sectors;
drop policy if exists sectors_update_team on public.sectors;
create policy sectors_select_team on public.sectors
for select to authenticated
using (deleted_at is null and public.is_internal_team_member(team_id));
create policy sectors_insert_team on public.sectors
for insert to authenticated
with check (public.is_internal_team_member(team_id) and deleted_at is null);
create policy sectors_update_team on public.sectors
for update to authenticated
using (public.is_internal_team_member(team_id))
with check (public.is_internal_team_member(team_id));

drop policy if exists tasks_select_team on public.tasks;
drop policy if exists tasks_insert_team on public.tasks;
drop policy if exists tasks_update_team on public.tasks;
create policy tasks_select_team on public.tasks
for select to authenticated
using (deleted_at is null and public.is_internal_team_member(team_id));
create policy tasks_insert_team on public.tasks
for insert to authenticated
with check (public.is_internal_team_member(team_id) and deleted_at is null);
create policy tasks_update_team on public.tasks
for update to authenticated
using (public.is_internal_team_member(team_id))
with check (public.is_internal_team_member(team_id));

drop policy if exists assignments_select_team on public.assignments;
drop policy if exists assignments_insert_team on public.assignments;
drop policy if exists assignments_update_team on public.assignments;
create policy assignments_select_team on public.assignments
for select to authenticated
using (deleted_at is null and public.is_internal_team_member(team_id));
create policy assignments_insert_team on public.assignments
for insert to authenticated
with check (public.is_internal_team_member(team_id) and deleted_at is null);
create policy assignments_update_team on public.assignments
for update to authenticated
using (public.is_internal_team_member(team_id))
with check (public.is_internal_team_member(team_id));

drop policy if exists knowledge_base_select_team on public.knowledge_base;
drop policy if exists knowledge_base_insert_team on public.knowledge_base;
drop policy if exists knowledge_base_update_team on public.knowledge_base;
create policy knowledge_base_select_team on public.knowledge_base
for select to authenticated
using (deleted_at is null and public.is_internal_team_member(team_id));
create policy knowledge_base_insert_team on public.knowledge_base
for insert to authenticated
with check (public.is_internal_team_member(team_id) and deleted_at is null);
create policy knowledge_base_update_team on public.knowledge_base
for update to authenticated
using (public.is_internal_team_member(team_id))
with check (public.is_internal_team_member(team_id));

-- Feature tables introduced later
drop policy if exists contacts_select_team on public.contacts;
drop policy if exists contacts_insert_team on public.contacts;
drop policy if exists contacts_update_team on public.contacts;
create policy contacts_select_team on public.contacts
for select to authenticated
using (deleted_at is null and public.is_internal_team_member(team_id));
create policy contacts_insert_team on public.contacts
for insert to authenticated
with check (public.is_internal_team_member(team_id) and deleted_at is null);
create policy contacts_update_team on public.contacts
for update to authenticated
using (public.is_internal_team_member(team_id))
with check (public.is_internal_team_member(team_id));

drop policy if exists notifications_select_team on public.notifications;
drop policy if exists notifications_insert_team on public.notifications;
drop policy if exists notifications_update_team on public.notifications;
create policy notifications_select_team on public.notifications
for select to authenticated
using (deleted_at is null and public.is_internal_team_member(team_id));
create policy notifications_insert_team on public.notifications
for insert to authenticated
with check (public.is_internal_team_member(team_id) and deleted_at is null);
create policy notifications_update_team on public.notifications
for update to authenticated
using (public.is_internal_team_member(team_id))
with check (public.is_internal_team_member(team_id));

-- Team metadata exposure guard
drop policy if exists teams_select_member on public.teams;
create policy teams_select_member on public.teams
for select to authenticated
using (public.is_internal_team_member(id));

drop policy if exists team_members_select_member on public.team_members;
create policy team_members_select_member on public.team_members
for select to authenticated
using (public.is_internal_team_member(team_id));

drop policy if exists audit_events_select_team on public.audit_events;
drop policy if exists audit_events_insert_team on public.audit_events;
create policy audit_events_select_team on public.audit_events
for select to authenticated
using (public.is_internal_team_member(team_id));
create policy audit_events_insert_team on public.audit_events
for insert to authenticated
with check (
  public.is_internal_team_member(team_id)
  and actor_user_id = auth.uid()
);
