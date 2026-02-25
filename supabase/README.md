# Supabase Bootstrap (Minimal)

## Files
- `001_schema.sql`: core tables and indexes for the current tracker model.
- `002_rls.sql`: baseline row-level security policies.
- `003_feature_batches_schema.sql`: schema extensions for notes/history, agreements expiry, engagement links, partner qualification flags, and knowledge base.
- `004_feature_batches_rls.sql`: RLS policy for the knowledge base table.
- `005_auth_team_softdelete_audit.sql`: team/auth model, soft-delete columns, helper RPCs, and audit table.
- `006_team_rls_policies.sql`: team-scoped RLS policies (authenticated users only).
- `007_contacts_schema_and_rls.sql`: contacts table + `tasks.contact_ids` + team-scoped contacts RLS.
- `008_tenant_hardening_notifications.sql`: team-scoped unique conflict indexes + notifications table with RLS.

## Apply in Supabase
1. Open Supabase SQL Editor.
2. Run `001_schema.sql`.
3. Run `002_rls.sql`.
4. Run `003_feature_batches_schema.sql`.
5. Run `004_feature_batches_rls.sql`.
6. Run `005_auth_team_softdelete_audit.sql`.
7. Run `006_team_rls_policies.sql`.
8. Run `007_contacts_schema_and_rls.sql`.
9. Run `008_tenant_hardening_notifications.sql`.

## Upgrade from earlier schema
If your project already ran old `001`/`002` before feature batches:
1. Run `003_feature_batches_schema.sql`.
2. Run `004_feature_batches_rls.sql`.
3. Run `005_auth_team_softdelete_audit.sql`.
4. Run `006_team_rls_policies.sql`.
5. Run `007_contacts_schema_and_rls.sql`.
6. Run `008_tenant_hardening_notifications.sql`.

## Seed data
Run:

```bash
node scripts/seed_supabase_from_json.mjs
```

## Notes
- IDs are `text` to stay compatible with current frontend-generated IDs (`ent_*`, `part_*`, `tsk_*`, `asg_*`).
- `tasks.checklist` is stored as `jsonb` and maps to the app checklist array.
- Current app now syncs to Supabase at runtime and keeps localStorage as fallback cache.
