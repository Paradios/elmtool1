# Current Status (2026-02-23)

## MCP Connection
- Supabase MCP server is registered as `supabase` and authenticated with OAuth.
- Schema migrations were executed successfully over MCP.
- API connectivity check passed (`rest/v1` reachable with configured keys).
- Browser-mode permission check passed with anon key:
  - insert: `201`
  - delete: `204`
  - select: `200`

## App State
- Frontend stack: static `index.html` + `app.js` + `styles.css`.
- Runtime backend: Supabase (with localStorage fallback).
- Frontend loads Supabase through `config.js` + `@supabase/supabase-js`.
- Save flow: local render/save first, then queued Supabase sync (upsert + delete stale rows).

## Data Snapshot
- Source files:
  - `initial_data.json`: entities=14, tasks=53
  - `new_partners.json`: partners=10
- Supabase after seeding:
  - entities=14
  - partners=10
  - sectors=19
  - tasks=53
  - assignments=0

## Database Setup
- Applied `supabase/001_schema.sql` (tables, indexes, triggers).
- Applied `supabase/002_rls.sql` and updated policies to allow `anon, authenticated`.
- Verified all tables have RLS enabled and active policies:
  - `entities_auth_all`
  - `partners_auth_all`
  - `sectors_auth_all`
  - `tasks_auth_all`
  - `assignments_auth_all`

## New Files
- `config.js`: runtime Supabase URL + anon key for browser client.
- `scripts/seed_supabase_from_json.mjs`: seeds Supabase from local JSON files.
