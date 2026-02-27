# Executive & Ministry Dashboard Product Spec

Version: 1.0  
Date: 2026-02-25  
Scope: `project-tracker` (static frontend + Supabase backend)

## 1) Why This Feature Exists

You already run an internal project tracker that contains operational details for multiple ministries. You now need a minister-facing dashboard that:

1. Shows progress clearly.
2. Hides internal/operational details.
3. Scales to multiple ministries without cloning products.
4. Enforces access in the backend (not only in UI).

This document defines the full product design, architecture, and implementation tasks based on your current code and schema.

## 2) Current-State Baseline (As Built Today)

### 2.1 Frontend

- Single-page static app: `index.html` + `app.js` + `styles.css`.
- Current views include kanban/list/portfolio/agreements/notifications/matrix.
- Internal controls are broadly available in the main UI.

Relevant files:
- `index.html`
- `app.js`
- `styles.css`

### 2.2 Auth and Team Model

- Supabase auth with magic link.
- Team model exists (`teams`, `team_members`, `user_profiles`).
- Current roles: `owner`, `admin`, `member`.
- Invite flow supports those 3 roles only.

Relevant files:
- `supabase/005_auth_team_softdelete_audit.sql`
- `app.js` (`fetchCurrentTeamRole`, `inviteMemberPrompt`)

### 2.3 RLS and Security

- Team-scoped RLS exists across core tables.
- Current RLS allows any team member to select and write data on internal tables.
- No separation between internal user access and executive read-only exposure.

Relevant files:
- `supabase/006_team_rls_policies.sql`
- `supabase/007_contacts_schema_and_rls.sql`
- `supabase/008_tenant_hardening_notifications.sql`

### 2.4 Data Reality

From `initial_data.json`:
- 14 entities.
- 53 tasks.
- Most are `status = Now`.
- Almost all are `category = Project`.
- No structured due-date/follow-up population for executive analytics.

Implication: executive dashboard needs standardized reporting fields and publish workflow to avoid noisy/unstructured outputs.

## 3) Product Vision

One product, two surfaces:

1. Internal Workspace (`/`): detailed operational planning for delivery team.
2. Executive Workspace (`/executive`): curated, safe, decision-oriented view for ministers and external stakeholders.

No separate backend. No duplicate data entry. No manual copy/paste between tools.

## 4) Goals and Non-Goals

## 4.1 Goals

1. Deterministic sharing: exactly defined fields can appear externally.
2. Zero accidental leakage of notes/contacts/internal comments.
3. Per-ministry access scoping.
4. Read-only executive experience.
5. Auditability: what was shared, by whom, when.
6. Reusable model for all ministries.

## 4.2 Non-Goals

1. Replacing your internal task management workflow.
2. Real-time collaborative editing for ministers.
3. Building a separate microservice stack.
4. Exposing raw tasks directly to external viewers.

## 5) Personas

1. `owner`: full system control.
2. `admin`: operational management and publishing.
3. `member`: execution and updates.
4. `executive_viewer`: minister or ministry delegate; view only curated data.
5. `reviewer` (optional role): validates publish readiness (can be merged into admin if you want simpler scope).NONEED

## 6) Product Requirements

## 6.1 Deterministic Sharing Policy (Core Requirement)

Adopt `deny_by_default`:

1. No internal field is externally visible unless explicitly mapped.
2. Executive dashboard reads from curated publish tables only.
3. Internal tables remain inaccessible to `executive_viewer` via RLS.

### 6.1.1 Data Classification

1. `internal_only`: never shown externally.
2. `executive_summary`: safe for minister dashboard.
3. `executive_decision`: safe and required for decision queue.

### 6.1.2 Field-Level Share Matrix (Current Model -> Executive Policy)

| Current source field | Class | Shared? | Rule |
|---|---:|---:|---|
| `tasks.title` | executive_summary | Yes | Only if published |
| `tasks.status` | executive_summary | Yes | Map to executive status taxonomy |
| `tasks.category` | executive_summary | Yes | Project/Program type label |
| `tasks.entity_id` | executive_summary | Yes | Must match allowed ministry scope |
| `tasks.owner` | internal_only | No | Keep internal unless explicitly approved |
| `tasks.notes` | internal_only | No | Never show raw notes |
| `tasks.checklist` | internal_only | No | Never show raw checklist text |
| `contacts.*` | internal_only | No | Never show in executive view |
| `assignments.*` | internal_only | No | Hide partner assignment detail by default |
| `notifications.*` | internal_only | No | Separate internal alert stream |
| `knowledge_base.*` | internal_only | No | Internal unless separately curated |

## 6.2 Executive Dashboard Must Include

1. Ministry overview KPIs.
2. Initiative cards with progress and status.
3. Risks and blockers summary (public-safe phrasing).
4. Decision queue (what decision is needed, by when, impact).
5. Milestone timeline (next 30/60/90 days).
6. Last updated and confidence indicators.



## 6.3 Executive Dashboard Must Exclude

1. Raw operational notes.
2. Internal assignee identities if sensitive.
3. Contact names/phones/emails.
4. Vendor negotiation details.
5. Draft/unreviewed updates.

## 7) UX Architecture

## 7.1 Route Strategy

1. `/` = internal workspace.
2. `/executive` = executive workspace.

Role behavior:
1. If `executive_viewer`, default redirect to `/executive`.
2. `executive_viewer` cannot open internal views even by URL manipulation.
3. `owner/admin/member` can access `/` and optionally preview `/executive`.

## 7.2 Executive Information Architecture

1. Header:
   - Ministry name.
   - Last refresh timestamp.
   - Reporting period selector.
2. KPI band:
   - Total initiatives.
   - On-track ratio.
   - At-risk count.
   - Delayed count.
   - Decisions required.
3. Initiative portfolio:
   - Card/table with `title`, `progress`, `RAG`, `next milestone`, `public blocker summary`.
4. Decisions panel:
   - Urgency-sorted decisions requiring minister action.
5. Milestones timeline:
   - Upcoming milestones by date and status.
6. Trends:
   - Week-over-week movement of on-track/at-risk/delayed.

## 7.3 UX Rules

1. Read-only by design.
2. Minimal navigation depth (max 2 levels).
3. Always show data freshness.
4. Clearly label confidence: `verified`, `estimated`, `stale`.
5. Arabic-first labels (English optional in smaller text).

## 8) Data Model Design

Create curated reporting entities rather than exposing raw tasks.

## 8.1 New / Updated Schema

### A) Extend roles

In `team_members.role` check constraint:

- Add `executive_viewer`.
- Optional: add `reviewer`.

### B) Access scope

`public.executive_access_scope`
- `team_id uuid not null`
- `user_id uuid not null`
- `entity_id text not null` (ministry/entity)
- `created_by uuid`
- `created_at timestamptz`
- PK: `(team_id, user_id, entity_id)`

Purpose: define exactly which ministries an executive user can view.

### C) Published initiatives

`public.published_initiatives`
- `id text primary key`
- `team_id uuid not null`
- `entity_id text not null`
- `source_task_id text null` (optional mapping)
- `title text not null`
- `initiative_type text not null default 'Project'`
- `executive_status text not null check in (`on_track`, `at_risk`, `delayed`, `done`)`
- `progress_percent int not null check between 0 and 100`
- `risk_level text not null check in (`green`, `amber`, `red`)`
- `public_summary text not null default ''`
- `public_blocker_summary text not null default ''`
- `next_milestone_name text`
- `next_milestone_date date`
- `decision_required boolean not null default false`
- `decision_title text`
- `decision_due_date date`
- `decision_impact text`
- `confidence text not null default 'verified' check in (`verified`, `estimated`, `stale`)`
- `publish_state text not null check in (`draft`, `in_review`, `published`, `archived`)`
- `published_at timestamptz`
- `published_by uuid`
- `last_verified_at timestamptz`
- `deleted_at timestamptz`
- `created_at timestamptz`
- `updated_at timestamptz`

### D) Published milestones

`public.published_milestones`
- `id text primary key`
- `team_id uuid not null`
- `initiative_id text not null references published_initiatives(id)`
- `name text not null`
- `due_date date`
- `status text not null check in (`planned`, `on_track`, `at_risk`, `delayed`, `done`)`
- `public_note text not null default ''`
- `sort_order int not null default 0`
- `deleted_at timestamptz`
- `created_at timestamptz`
- `updated_at timestamptz`

### E) Publish audit

Use existing `audit_events` with new `entity_type` values:
- `published_initiative`
- `published_milestone`
- `publish_batch`

## 8.2 Optional Future Table

`public.publish_reviews` (if strict review workflow is needed later).

## 9) Authorization and RLS Architecture

## 9.1 Helper Functions

Add:

1. `public.team_role(target_team_id uuid)` -> text
2. `public.can_access_internal_team(target_team_id uuid)` -> boolean  
   Rule: role in (`owner`, `admin`, `member`, `reviewer`)
3. `public.can_view_executive_entity(target_team_id uuid, target_entity_id text)` -> boolean  
   Rule:
   - Internal roles: yes for any team entity.
   - Executive viewers: yes only if entry exists in `executive_access_scope`.
4. `public.can_publish_team_data(target_team_id uuid)` -> boolean  
   Rule: role in (`owner`, `admin`, `reviewer` if enabled).

## 9.2 Internal Table Policy Changes

For `entities`, `partners`, `tasks`, `assignments`, `contacts`, `knowledge_base`, `notifications`:

1. Replace broad `is_team_member(team_id)` select/update/insert checks with role-aware checks.
2. `executive_viewer` should have no access to these internal tables.

## 9.3 Executive Table Policies

`published_initiatives` and `published_milestones`:

1. Select:
   - Allowed when `can_view_executive_entity(team_id, entity_id)` is true.
2. Insert/update:
   - Allowed only when `can_publish_team_data(team_id)` is true.
3. Soft-delete:
   - Same publisher rule.

## 10) Publish Workflow

## 10.1 Lifecycle

1. Draft:
   - Internal user prepares executive-safe record.
2. In review:
   - Reviewer validates wording, status, and decision framing.
3. Published:
   - Visible on executive dashboard.
4. Archived:
   - Hidden from current period but preserved for traceability.

## 10.2 Mandatory Validation Before Publish

1. `title` not empty.
2. `progress_percent` in 0..100.
3. `executive_status` and `risk_level` present.
4. If `decision_required = true`, then `decision_title` and `decision_due_date` required.
5. `public_summary` max length rule (recommended 400 chars).
6. No prohibited fields (contact info, raw internal notes).

## 11) KPI Definitions (Deterministic)

All KPIs are computed only from rows where `publish_state = 'published'` and `deleted_at is null`.

1. `total_initiatives` = count rows.
2. `on_track_count` = count where `executive_status = 'on_track'`.
3. `at_risk_count` = count where `executive_status = 'at_risk'`.
4. `delayed_count` = count where `executive_status = 'delayed'`.
5. `completion_avg` = avg(`progress_percent`) rounded.
6. `decisions_required_count` = count where `decision_required = true`.
7. `data_freshness_stale_count` = count where `last_verified_at < now()-14 days` OR confidence=`stale`.

Status mapping from internal `tasks.status` (default mapping):
- `Now` -> `on_track`
- `Review` -> `at_risk`
- `Waiting` -> `at_risk`
- `On Hold` -> `delayed`
- `Done` -> `done`

Mapping is configurable later by ministry profile.

## 12) API / Query Contract

For executive UI, query only:

1. `published_initiatives` (filtered by allowed entities and publish state).
2. `published_milestones` (joined by initiative).

Never query:
1. `tasks`
2. `contacts`
3. `knowledge_base`
4. `audit_events` (unless separate internal admin UI)

## 13) Frontend Implementation Design

## 13.1 New Files

1. `executive.html`  
   Separate page shell for executive UI.
2. `executive.js`  
   Read-only rendering and executive queries.
3. `executive.css`  
   Focused style layer for clean reporting UI.

Reuse:
1. `config.js` for Supabase config.
2. existing auth session handling pattern.

## 13.2 Existing File Changes

1. `index.html`
   - Remove/guard local-mode button in production.
   - Add route/entry links if needed.
2. `app.js`
   - Extend role handling for `executive_viewer`.
   - Restrict internal controls for non-internal roles.
   - Update invite flow role options.
3. `_redirects`
   - Add rewrite for `/executive` to `/executive.html`.
4. `scripts/prepare_netlify_drop.sh`
   - Include new executive files in deploy bundle.

## 13.3 Guardrails in UI

1. If role is `executive_viewer` and user lands on `/`, redirect to `/executive`.
2. Hide all edit/create/import/export actions for executive role.
3. Enforce backend checks regardless of UI checks.

## 14) Security Hardening Requirements

1. Disable local mode in production deploy.
2. Keep `anonKey` only; never expose service role.
3. Add policy tests to validate no access leakage.
4. Add secure defaults:
   - unpublished rows not visible externally,
   - no entity scope = no data.

## 15) Migration Plan (SQL Files)

Add new migrations:

1. `supabase/009_executive_rbac_publish_schema.sql`
   - Role constraint extension.
   - New tables (`executive_access_scope`, `published_initiatives`, `published_milestones`).
   - Helper functions.
   - Indexes and triggers.
2. `supabase/010_executive_rls_policies.sql`
   - Role-aware policy updates for internal tables.
   - RLS policies for publish tables.
3. `supabase/011_executive_seed_bootstrap.sql` (optional)
   - Seed from existing tasks for first publish baseline.

Update:
1. `supabase/README.md` with apply order through `010`/`011`.

## 16) Detailed Task Plan (Mapped to Current Repo)

## Phase 0: Foundation and Safety (Priority P0)

1. Decide production behavior for local mode.
   - File: `index.html`, `app.js`
   - Output: no unauthenticated bypass in production.
2. Add role vocabulary updates in frontend constants and invite prompt.
   - File: `app.js`
   - Output: `executive_viewer` handled consistently.
3. Add role banner wording in UI.
   - File: `app.js`, `styles.css`
   - Output: clear role context on top bar.

Acceptance:
1. Executive user cannot enter internal UI actions.
2. Non-authenticated user cannot open full app in production mode.

## Phase 1: Backend RBAC and Curated Schema (P0)

1. Create migration `009_executive_rbac_publish_schema.sql`.
2. Create migration `010_executive_rls_policies.sql`.
3. Validate with SQL checks:
   - Executive user select from `tasks` -> denied.
   - Executive user select from `published_initiatives` with scope -> allowed.
   - Executive user select from other entity scope -> denied.
4. Update invite RPC role validation to include new role(s).
   - File: `supabase/005_auth_team_softdelete_audit.sql` (or additive migration function replace).

Acceptance:
1. RLS policy tests pass for all role/entity combinations.
2. Existing internal users continue to function.

## Phase 2: Publish Workflow in Internal App (P0)

1. Add "Publish to Executive" action in task/initiative modal.
   - File: `app.js`, `index.html`, `styles.css`
2. Build publish form fields:
   - executive status, risk, progress, public summary, decision block, confidence.
3. Add validation messages and save states (`draft`, `in_review`, `published`).
4. Write to `published_initiatives` and `published_milestones`.
5. Record `audit_events`.

Acceptance:
1. Internal user can publish safely.
2. Prohibited fields are not copied.
3. Publish state transitions are enforced.

## Phase 3: Executive Dashboard UI (P0)

1. Create `executive.html`.
2. Create `executive.js`:
   - auth + role gate,
   - fetch curated data,
   - render KPI/portfolio/decisions/timeline.
3. Create `executive.css`.
4. Update `_redirects` and deploy script.

Acceptance:
1. Executive users land on a clean, read-only dashboard.
2. Dashboard respects entity scope.
3. Internal users can optionally preview executive page.

## Phase 4: Quality, Reporting, and Rollout (P1)

1. Add test checklist for security and field leakage.
2. Add data freshness warnings.
3. Add trend calculations (weekly snapshot logic).
4. Add onboarding docs for each ministry setup.
   - role assignment
   - entity scope assignment
   - first publish process

Acceptance:
1. No leakage findings in QA.
2. Ministry onboarding can be done in under 30 minutes.

## 17) Testing Strategy

## 17.1 Security Tests (Must Pass)

1. `executive_viewer` cannot read `tasks`, `contacts`, `knowledge_base`, `notifications`.
2. `executive_viewer` can read only scoped entities in published tables.
3. URL tampering does not bypass scope.
4. Local mode bypass disabled in production.

## 17.2 Functional Tests

1. Publish draft -> in_review -> published lifecycle.
2. KPI totals match deterministic formulas.
3. Decision queue shows only required decisions.
4. Milestone timeline ordering and overdue flags are correct.

## 17.3 UX Tests

1. Mobile and desktop readability.
2. Arabic text rendering and truncation behavior.
3. Empty-state behavior when no published initiatives exist.

## 18) Rollout Plan

1. Deploy backend migrations to dev/staging.
2. Create one pilot executive account for Ministry of Finance only.
3. Publish 5-10 initiatives and validate with stakeholders.
4. Collect feedback, tune KPI wording and thresholds.
5. Expand to additional ministries using scope entries.

## 19) Definition of Done

Feature is done when:

1. Executive dashboard is live and scoped per ministry.
2. `executive_viewer` cannot access internal operational data at DB level.
3. Internal team can publish curated updates through workflow.
4. KPI outputs are deterministic and auditable.
5. Production deployment removes unauthenticated local bypass.

## 20) Open Decisions (Need Product Owner Confirmation)

1. Do you want a separate `reviewer` role now, or keep review under `admin` only? no only one role 

2. Do ministers need trend charts from day 1, or can trend ship in phase 4? 
no need for now 
3. Should partner names ever appear externally, or always aggregated/anonymized?  anonymized
4. How strict should stale-data threshold be: 7 days or 14 days? 14 
5. Should each ministry have custom KPI weights, or one standard model initially? its more abuot tracking the sevral projects in each minstery and how they are progressing ...sevral stages 

## 21) Recommended MVP Scope (What to Build First)

Implement first:

1. Role + scope + RLS isolation.
2. Published tables and publish action.
3. Executive page with KPI + initiatives + decisions.
4. Production hardening for local mode.

Defer until after pilot:

1. Advanced trends and benchmarking.
2. Complex weighted scoring per ministry.
3. Additional workflow states beyond basic publish lifecycle.

---

This spec is intentionally aligned to your existing architecture (static frontend + Supabase RLS). It avoids tool sprawl, enforces secure sharing by default, and supports multi-ministry scale with one product configuration model.
