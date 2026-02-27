-- Fix add_team_member_by_email ambiguity introduced by role expansion migration.
-- Symptoms before fix: column reference "team_id" is ambiguous.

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

grant execute on function public.add_team_member_by_email(text, text) to authenticated;
