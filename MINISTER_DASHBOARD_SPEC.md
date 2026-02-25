# Minister Dashboard Product Spec (Phase 1)

Version: 1.1  
Date: 2026-02-25  
Project: `project-tracker`  
Owner: Product + Delivery Team

## 1) Purpose

Build a **minister-facing dashboard** for each ministry that shows, in a highly professional and minimal way:

1. What digital transformation projects are active.
2. What progress is happening in each project.
3. What achievements happened recently.
4. What decisions are needed from the minister.
5. What next steps are coming.

This phase is strictly for dashboard, data publishing, and quality control.  
AI control, chat-based tasking, and Telegram integration are planned later as a separate spec/execution phase.

## 2) Locked Product Decisions (Confirmed)

1. Use term: **Minister**, not Executive.
2. No `reviewer` role in this phase.
3. One app architecture (not multiple tools).
4. One reusable dashboard pattern for all ministries.
5. Dashboard access is ministry-scoped and read-only.
6. Only curated/published information is visible to ministers.

## 3) Scope

## In Scope (Phase 1)

1. Minister dashboard UI and route.
2. Curated publish model from internal task data.
3. Role-based and ministry-scoped access control.
4. Professional minimal design language.
5. Data quality/qualification rules and publish workflow.

## Out of Scope (Phase 1)

1. AI writing/updating tasks directly.
2. Voice/chat “talk to app” controls.
3. Telegram bot task orchestration.
4. Auto-publish without human confirmation.

## 4) Primary Users

1. `owner` (internal): full control.
2. `admin` (internal): manages updates and publishing.
3. `member` (internal): updates tasks and project status.
4. `minister_viewer` (external): read-only dashboard for a scoped ministry.

## 5) Product Outcome

For each minister, the dashboard must answer in under 60 seconds:

1. Where do we stand right now?
2. What moved forward recently?
3. What is at risk?
4. What do you need to decide?
5. What happens next?

## 6) Dashboard Information Architecture (Minister View)

Route: `/minister`

## Section A: Header

1. Ministry name.
2. Reporting period.
3. Last update timestamp.
4. Data quality badge (`Fresh`, `Aging`, `Needs Update`).

## Section B: KPI Strip

1. Total active projects.
2. On-track projects.
3. At-risk projects.
4. Delayed projects.
5. Decisions required.

## Section C: Project Portfolio (Core Table/Cards)

Each row/card includes only:

1. Project title.
2. Progress %.
3. Status (`On Track`, `At Risk`, `Delayed`, `Completed`).
4. Key achievement (short, approved).
5. Next step (short, approved).
6. Next milestone date.
7. Decision required flag.

## Section D: Achievements Feed

Chronological list of meaningful outcomes (not internal activity noise).

## Section E: Decisions Panel

Only minister-relevant decisions:

1. Decision title.
2. Why needed now.
3. Due date.
4. Impact if delayed.

## Section F: Next 30/60/90 Days

Timeline of upcoming approved milestones and next steps.

## 7) What Gets Shared vs Hidden (Deterministic)

Principle: `deny_by_default`.

No field is visible to minister unless mapped as publish-safe.

## 7.1 Publish-Safe (Allowed)

1. Ministry name.
2. Project title.
3. Progress %.
4. Dashboard status.
5. Achievement summary.
6. Next step summary.
7. Milestone names and dates.
8. Decision metadata.
9. Update freshness and confidence label.

## 7.2 Internal Only (Blocked)

1. Raw task notes.
2. Raw checklist text.
3. Contacts and personal details.
4. Internal owner assignments (unless explicitly approved later).
5. Partner negotiation details.
6. Internal notifications stream.
7. Knowledge base internals.

## 8) Data Qualification Model (How We Trust What Is Shown)

Each published project entry must carry quality metadata.

## 8.1 Required Quality Fields

1. `last_verified_at`
2. `updated_by`
3. `confidence` (`verified`, `estimated`)
4. `source_refs` (internal IDs only, not displayed to minister)

## 8.2 Freshness Rules

1. `Fresh`: verified in last 7 days.
2. `Aging`: 8-14 days.
3. `Needs Update`: more than 14 days.

## 8.3 Progress Rule

`progress_percent` is mandatory and must be `0..100`.

Progress must be based on milestone completion or approved weighted tasks, not free text.

## 8.4 Status Rule

Use one standardized status per project:

1. `On Track`
2. `At Risk`
3. `Delayed`
4. `Completed`

No custom ad-hoc statuses in minister view.

## 8.5 Publish Validation Gate

Cannot publish if any of these fail:

1. Missing project title.
2. Missing progress.
3. Missing status.
4. Decision required but decision fields incomplete.
5. Achievement/next step text contains blocked internal details.

## 9) UX Design Direction (Professional + Minimal)

## 9.1 Visual Principles

1. Clean and formal.
2. Strong hierarchy.
3. Low visual noise.
4. Consistent spacing and typography.
5. High Arabic readability first.

## 9.2 Layout Principles

1. Max two-level navigation.
2. KPI first, project evidence second, details third.
3. No crowded widgets.
4. Default to summary; allow one-click drill-down per project.

## 9.3 Content Style

1. Decision-oriented wording.
2. Short, factual statements.
3. Avoid internal jargon.
4. Avoid exposing technical internals unless required for decision clarity.

## 9.4 Interaction Rules

1. Read-only in minister mode.
2. Fast filter by project status.
3. Fast filter by decision-needed.
4. Export print/PDF summary later (optional P1).

## 10) Architecture (Based on Current App)

Current stack remains:

1. Static frontend pages.
2. Supabase auth + PostgreSQL + RLS.
3. Shared config and auth session.

New minister surface:

1. `minister.html`
2. `minister.js`
3. `minister.css`

No separate backend service needed.

## 11) Data Model (Phase 1)

Keep internal tables unchanged for operations.  
Add publish-layer tables for minister dashboard.

## 11.1 New Role

`minister_viewer` in `team_members.role`.

## 11.2 New Scope Table

`minister_access_scope`

1. `team_id`
2. `user_id`
3. `entity_id` (ministry/entity)
4. `created_at`
5. `created_by`

Purpose: exactly which ministry data each minister can read.

## 11.3 New Publish Tables

`minister_projects`

1. `id`
2. `team_id`
3. `entity_id`
4. `source_task_id` (optional)
5. `title`
6. `progress_percent`
7. `dashboard_status`
8. `achievement_summary`
9. `next_step_summary`
10. `next_milestone_name`
11. `next_milestone_date`
12. `decision_required`
13. `decision_title`
14. `decision_due_date`
15. `decision_impact`
16. `last_verified_at`
17. `confidence`
18. `publish_state` (`draft`, `published`, `archived`)
19. `published_at`
20. `published_by`
21. `created_at`
22. `updated_at`
23. `deleted_at`

`minister_milestones`

1. `id`
2. `team_id`
3. `project_id`
4. `name`
5. `due_date`
6. `status`
7. `public_note`
8. `sort_order`
9. `created_at`
10. `updated_at`
11. `deleted_at`

## 12) Access Control and RLS

## 12.1 Internal Tables

`minister_viewer` must have no access to:

1. `tasks`
2. `contacts`
3. `assignments`
4. `knowledge_base`
5. `notifications`
6. other internal operational tables

## 12.2 Minister Tables

`minister_viewer` can only read rows where:

1. user belongs to team.
2. `entity_id` is in `minister_access_scope` for that user.
3. row is `publish_state = 'published'`.

## 12.3 Internal Roles

`owner/admin/member` can read internal data.  
Publishing permission for Phase 1:

1. `owner`
2. `admin`

## 13) Publish Workflow (Smooth and Fast)

1. Internal team updates normal tasks.
2. Internal user opens “Publish to Minister” panel.
3. System suggests values (status/progress) from internal context.
4. User finalizes achievement, next step, decisions.
5. User clicks Publish.
6. Minister dashboard reflects published record instantly.

No extra role gate in this phase (since no reviewer).

## 14) How We Fill Dashboard Data from Current Task System

## 14.1 Source Mapping (Lean)

From `tasks`:

1. `title` -> project title (edited for minister-safe wording if needed).
2. `status` -> dashboard status mapping.
3. task completion/milestone completion -> progress.
4. selected task updates -> achievement/next step summary.

From timeline/planning fields:

1. milestone date fields -> next milestone card.

From publish form:

1. decision fields.
2. quality metadata.

## 14.2 Status Mapping (Default)

1. `Now` -> `On Track`
2. `Review` -> `At Risk`
3. `Waiting` -> `At Risk`
4. `On Hold` -> `Delayed`
5. `Done` -> `Completed`

## 15) Implementation Plan (Phase 1)

## Step 1: Schema and Security

1. Add migration `009_minister_dashboard_schema.sql`.
2. Add migration `010_minister_dashboard_rls.sql`.
3. Add/replace helper functions for role and scope checks.
4. Update role constraints + invite flow role validation.

## Step 2: Internal Publish UI

1. Add “Publish to Minister” action in internal app.
2. Add publish form with required validation.
3. Save `draft/published` records to minister tables.
4. Log `audit_events` for publish operations.

## Step 3: Minister Dashboard UI

1. Create `minister.html`.
2. Create `minister.js` (auth, scope, render).
3. Create `minister.css` (professional minimal visual language).
4. Add route rewrite for `/minister`.

## Step 4: Production Hardening

1. Disable local-mode bypass in production.
2. Verify no data leakage by direct table query from `minister_viewer`.
3. Validate performance and responsiveness.

## 16) Acceptance Criteria

1. Minister sees only scoped ministry data.
2. Minister sees only published fields.
3. Internal details cannot be queried by minister role.
4. Dashboard shows progress, achievements, decisions, next steps clearly.
5. Data freshness badge works correctly.
6. Publish flow is smooth for internal team.

## 17) Test Checklist

## Security

1. `minister_viewer` denied on internal tables.
2. `minister_viewer` denied on unscoped entity.
3. `minister_viewer` denied on `draft` rows.

## Product

1. KPI counts equal published rows.
2. Decision panel only shows decision-required projects.
3. Timeline ordering is correct.

## UX

1. Clear on desktop and mobile.
2. Arabic typography and spacing remain clean.
3. No clutter with 50+ projects.

## 18) Future Phase Placeholder (Do Not Implement Now)

Phase 2 will be a separate spec and execution session:

1. AI-native task control inside app (“talk to the app”).
2. AI-assisted task creation/update/triage.
3. AI-generated publish drafts with strict validation.
4. Telegram integration for controlled task workflows.
5. Multi-project dynamic orchestration across ministries.

This phase will include model/provider decisions (for example GLM or others), prompt safety, action authorization, and audit controls.

## 19) Immediate Next Action

Start implementation at Phase 1 Step 1:

1. Create migration files for minister schema + RLS.
2. Update role handling in app and invite flow.
3. Build minimal minister page skeleton with live scoped data.
