-- Minister Dashboard RLS Policies (Phase 1)
-- Principle: deny_by_default

-- Helper: check if user is a minister_viewer for a given team
create or replace function public.is_minister_viewer(target_team_id uuid)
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
      and tm.role = 'minister_viewer'
  )
$$;

-- Helper: check if user has minister scope for entity
create or replace function public.has_minister_scope(target_team_id uuid, target_entity_id text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.minister_access_scope mas
    where mas.team_id = target_team_id
      and mas.user_id = auth.uid()
      and mas.entity_id = target_entity_id
  )
$$;

grant execute on function public.is_minister_viewer(uuid) to authenticated;
grant execute on function public.has_minister_scope(uuid, text) to authenticated;

-- Helper: internal team membership (exclude minister_viewer)
create or replace function public.is_internal_team_member(target_team_id uuid)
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
      and tm.role in ('owner', 'admin', 'member')
  )
$$;

grant execute on function public.is_internal_team_member(uuid) to authenticated;

-- ═══════════════════════════════════════════════
-- minister_access_scope policies
-- ═══════════════════════════════════════════════

-- Internal team admins can manage scope
drop policy if exists scope_select_internal on public.minister_access_scope;
create policy scope_select_internal on public.minister_access_scope
for select to authenticated
using (public.can_manage_team(team_id) or user_id = auth.uid());

drop policy if exists scope_insert_internal on public.minister_access_scope;
create policy scope_insert_internal on public.minister_access_scope
for insert to authenticated
with check (public.can_manage_team(team_id));

drop policy if exists scope_update_internal on public.minister_access_scope;
create policy scope_update_internal on public.minister_access_scope
for update to authenticated
using (public.can_manage_team(team_id))
with check (public.can_manage_team(team_id));

drop policy if exists scope_delete_internal on public.minister_access_scope;
create policy scope_delete_internal on public.minister_access_scope
for delete to authenticated
using (public.can_manage_team(team_id));

-- ═══════════════════════════════════════════════
-- minister_projects policies
-- ═══════════════════════════════════════════════

-- Internal team members can read all (for publish management)
drop policy if exists mp_select_internal on public.minister_projects;
create policy mp_select_internal on public.minister_projects
for select to authenticated
using (
  deleted_at is null
  and (
    -- Internal team members see everything
    public.is_internal_team_member(team_id)
    -- Minister viewers see only published + scoped
    or (
      public.is_minister_viewer(team_id)
      and publish_state = 'published'
      and public.has_minister_scope(team_id, entity_id)
    )
  )
);

-- Only owner/admin can insert/update
drop policy if exists mp_insert_internal on public.minister_projects;
create policy mp_insert_internal on public.minister_projects
for insert to authenticated
with check (public.can_manage_team(team_id));

drop policy if exists mp_update_internal on public.minister_projects;
create policy mp_update_internal on public.minister_projects
for update to authenticated
using (public.can_manage_team(team_id))
with check (public.can_manage_team(team_id));

-- ═══════════════════════════════════════════════
-- minister_milestones policies
-- ═══════════════════════════════════════════════

drop policy if exists mm_select_internal on public.minister_milestones;
create policy mm_select_internal on public.minister_milestones
for select to authenticated
using (
  deleted_at is null
  and (
    public.is_internal_team_member(team_id)
    or (
      public.is_minister_viewer(team_id)
      and exists (
        select 1 from public.minister_projects mp
        where mp.id = project_id
          and mp.team_id = minister_milestones.team_id
          and mp.publish_state = 'published'
          and mp.deleted_at is null
          and public.has_minister_scope(mp.team_id, mp.entity_id)
      )
    )
  )
);

drop policy if exists mm_insert_internal on public.minister_milestones;
create policy mm_insert_internal on public.minister_milestones
for insert to authenticated
with check (public.can_manage_team(team_id));

drop policy if exists mm_update_internal on public.minister_milestones;
create policy mm_update_internal on public.minister_milestones
for update to authenticated
using (public.can_manage_team(team_id))
with check (public.can_manage_team(team_id));

-- ═══════════════════════════════════════════════
-- Block minister_viewer from ALL internal tables
-- ═══════════════════════════════════════════════
-- The existing RLS policies on tasks, contacts, assignments, etc.
-- already use is_team_member() which checks for membership.
-- Since minister_viewer IS a team member, we need to explicitly
-- exclude them from internal tables.
--
-- NOTE:
-- Run 011_internal_rls_minister_guard.sql right after this migration.
-- It updates existing internal-table policies to use
-- public.is_internal_team_member(...) instead of public.is_team_member(...).
