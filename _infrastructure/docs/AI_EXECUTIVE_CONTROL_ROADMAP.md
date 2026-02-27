# AI Executive Control Roadmap (GLM-5)

## 1) Goal

Enable users to **talk to the app** (like terminal copilot behavior) so they can:
- Ask for summaries and status
- Create/update tasks by natural language
- Trigger safe operational actions with approval
- Publish executive updates faster

This roadmap is designed for your current architecture:
- `index.html` + `app.js` + `styles.css`
- Supabase auth + Postgres + RLS
- Minister/Executive dashboard + publish workflow already in place

---

## 2) Product Strategy

Use a phased approach:
1. **Read-first AI copilot** (no writes)
2. **Guided writes with confirmation** (low risk)
3. **Controlled high-impact actions** (publish/invite) with strict approvals
4. **Optional channels** (Telegram) later

Do not let AI write directly to DB from browser.
All AI actions must pass through server-side policy and audit.

---

## 3) Target User Experience

## 3.1 In-app “AI Assistant” panel
- A floating button opens an AI drawer in the internal app.
- User types: “Show overdue items in Entity X”, “Create 3 follow-up tasks for this week”, “Prepare executive summary for Entity Y”.
- Assistant returns:
  - Answer or plan
  - Structured action preview (what will change)
  - “Approve / Cancel” controls when a write is proposed

## 3.2 Action safety UX
- Low-risk actions: one-click confirm.
- High-risk actions (publish, invite role changes, bulk updates): two-step confirm.
- Every executed action is logged to audit trail.

## 3.3 Executive-safe output mode
- Assistant supports “internal” and “executive-safe” response modes.
- Executive-safe mode redacts internal-only details by default.

---

## 4) Architecture (Recommended)

## 4.1 Components
1. **Frontend AI UI (app)**
- Chat drawer + action cards + approval buttons.

2. **AI Orchestrator (Supabase Edge Function)**
- Receives chat intent.
- Builds scoped context.
- Calls GLM-5 API.
- Validates/normalizes proposed actions.
- Executes allowed actions through controlled tool handlers.

3. **Tool Layer (server-side)**
- Read tools: query tasks/entities/partners/notifications.
- Write tools: create/update tasks, follow-up, publish draft, publish executive update (role-gated).
- Policy gate before each tool call.

4. **Data layer (Supabase)**
- Existing app tables + new AI telemetry/action tables.
- RLS + role checks enforced.

## 4.2 Why this design
- Keeps GLM key off frontend.
- Prevents prompt injection from directly mutating DB.
- Preserves existing app architecture with minimal disruption.

---

## 5) GLM-5 Integration Design

## 5.1 API key handling
- Store GLM key in Edge Function secrets (never in `config.js` or browser).
- Rotate key periodically and on incident.

## 5.2 Model call pattern
- System prompt + policy prompt + compact context payload.
- Force JSON response schema for actions.
- Reject free-form unsafe function names.

## 5.3 Suggested response schema
```json
{
  "mode": "answer|propose_actions",
  "answer": "text",
  "actions": [
    {
      "type": "create_task|update_task|bulk_update|publish_executive",
      "risk": "low|high",
      "payload": {}
    }
  ],
  "needs_confirmation": true
}
```

---

## 6) Required Design Modifications

## 6.1 Frontend changes

### Files
- `index.html`
- `styles.css`
- `app.js`

### Additions
1. AI trigger button + drawer UI
2. Chat thread renderer
3. Action preview cards (before write)
4. Confirm/reject flow per proposed action
5. Profile toggle: `internal` vs `executive-safe`

### Frontend API calls
- `POST /functions/v1/ai-assistant/chat`
- `POST /functions/v1/ai-assistant/approve`
- `GET /functions/v1/ai-assistant/session/:id` (optional)

---

## 6.2 Backend changes (Edge Functions)

Create Edge Function: `ai-assistant`

### Endpoints
1. `POST /chat`
- Input: user text, context scope, profile mode
- Output: answer + action proposals

2. `POST /approve`
- Input: proposed action id + confirmation token
- Output: execution result

3. `POST /cancel`
- Input: proposed action id
- Output: canceled state

### Internal modules
- `policy.ts`: role/action authorization
- `context.ts`: build scoped context pack
- `glm.ts`: GLM-5 request + schema validation
- `tools.ts`: controlled action handlers
- `audit.ts`: write audit rows

---

## 6.3 Database changes (new migrations)

Add migrations (example names):
1. `013_ai_assistant_schema.sql`
2. `014_ai_assistant_rls.sql`
3. `015_ai_assistant_action_rpc.sql` (optional helpers)

### New tables
1. `ai_sessions`
- `id`, `team_id`, `user_id`, `created_at`, `updated_at`

2. `ai_messages`
- `id`, `session_id`, `role` (`user|assistant|system`), `content`, `metadata`, `created_at`

3. `ai_actions`
- `id`, `session_id`, `team_id`, `proposed_by_user_id`
- `action_type`, `risk_level`, `payload_json`
- `status` (`proposed|approved|rejected|executed|failed`)
- `result_json`, `error_text`, `created_at`, `updated_at`

4. `ai_action_approvals`
- `id`, `action_id`, `approved_by_user_id`, `decision`, `reason`, `created_at`

5. `ai_usage_metrics` (optional)
- token/cost/latency telemetry

### Policy requirements
- Team-scoped RLS for all AI tables.
- Only owners/admins can approve high-risk actions.
- Members can submit chat; execution rules are policy-controlled.

---

## 6.4 Authorization model for AI actions

## Action classes
1. **Read-only**
- Safe for owner/admin/member.

2. **Low-risk writes**
- Example: create task, update due date, add note.
- Require explicit user confirmation.

3. **High-risk writes**
- Example: publish executive update, bulk status changes, invite role changes.
- Require owner/admin and two-step confirmation.

## Hard rule
- AI never bypasses existing `canInviteMembers`/publish permission logic.

---

## 7) Execution Flow (Chat to Action)

1. User sends message from AI drawer.
2. Orchestrator pulls scoped context (team + role + filters + selected entity/task).
3. Orchestrator calls GLM-5 with strict schema expectation.
4. If answer-only: return response.
5. If action proposal: return action card(s) + risk labels + confirmation requirement.
6. User confirms.
7. Backend re-checks authorization, executes tool, writes audit records.
8. UI refreshes affected views and shows result summary.

---

## 8) Phase Roadmap (Ship Plan)

## Phase 0 (3-4 days): Foundation
- Define action taxonomy and risk matrix.
- Add AI tables/migrations.
- Build Edge Function skeleton + GLM connectivity test.
- Add feature flag (`AI_ASSISTANT_ENABLED`).

**Exit criteria**
- Secure GLM call works server-side.
- No API key exposure in frontend.

## Phase 1 (4-6 days): Read-Only Copilot
- Add chat drawer UI.
- Implement read-only tools: summaries, overdue, due-week, entity health.
- Add executive-safe response mode.

**Exit criteria**
- AI answers are scoped by team/role.
- No write path enabled yet.

## Phase 2 (5-7 days): Guided Low-Risk Writes
- Enable propose + confirm for low-risk actions.
- Implement idempotency keys for action execution.
- Add action results + rollback-friendly messaging.

**Exit criteria**
- Confirmed low-risk writes execute correctly.
- Audit events recorded for every write.

## Phase 3 (5-7 days): High-Risk Controlled Actions
- Add high-risk action class and two-step confirmations.
- Add publish/invite integration through existing guarded flows.
- Add stale-publish-aware assistant responses.

**Exit criteria**
- High-risk actions blocked for unauthorized roles.
- Owner/Admin approval flow stable.

## Phase 4 (Optional, 5-8 days): Telegram Channel
- Telegram bot webhook -> same orchestrator.
- Per-user auth binding + command gating.
- Restricted action set at launch.

**Exit criteria**
- Telegram actions obey same policy/audit model.

---

## 9) Testing & Validation Checklist

## Security
1. Prompt injection attempts cannot trigger raw SQL.
2. `executive_viewer` cannot access internal action paths.
3. High-risk actions denied for non-owner/admin.

## Product
1. At least 20 common prompts return deterministic useful responses.
2. Action preview exactly matches executed mutation.
3. Executive-safe outputs exclude internal contacts/notes.

## Reliability
1. Duplicate approval calls do not double-execute.
2. Failed actions return clear reasons.
3. Session history reload works after refresh.

---

## 10) Risks and Mitigations

1. **Hallucinated actions**
- Mitigation: strict JSON schema + allowlisted tool types only.

2. **Unauthorized execution**
- Mitigation: server-side policy gate before each action + RLS + role checks.

3. **Over-verbose context cost**
- Mitigation: compact context builder + profile modes + token budgets.

4. **User trust issues**
- Mitigation: preview-first UX + clear risk labels + explicit approvals.

---

## 11) Suggested First Sprint Backlog (Practical)

1. Add AI UI drawer + thread rendering.
2. Add migration `013_ai_assistant_schema.sql`.
3. Add Edge Function `ai-assistant` with `/chat` read-only.
4. Implement tools:
- `get_overdue_tasks`
- `get_due_week`
- `get_entity_summary`
- `get_publish_stale_items`
5. Add telemetry + audit integration.
6. Pilot with owner/admin users only.

---

## 12) Final Recommendation

Build this as a **policy-controlled AI orchestrator** over your existing app, not as direct model-to-database automation.  
This gives you terminal-like productivity while keeping security, auditability, and role isolation production-safe.

