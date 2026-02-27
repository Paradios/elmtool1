# Request for Proposal (RFP)
## Multi-Entity Project & Executive Dashboard Platform

- **RFP ID:** RFP-DX-2026-01
- **Issuing Organization:** Confidential (Digital Transformation Program)
- **Issue Date:** February 26, 2026
- **Proposal Due Date:** [Insert Date]
- **Primary Contact:** [Insert Name / Email]
- **Proposal Language:** English (Arabic UX delivery required)

---

## 1. Executive Summary

The issuing organization requests proposals from qualified software companies to design, build, secure, and deploy a **multi-entity project and task management platform** with a dedicated **Executive Dashboard**.

The platform must support:
- Internal delivery operations for project teams (Owner/Admin/Member roles)
- Controlled external visibility for Executives through a separate, restricted dashboard
- Secure publishing workflows from internal tasks to executive-facing updates
- Team-scoped multi-tenant data isolation with robust access control
- High-quality Arabic-first UX

This RFP is written as a greenfield request (build from zero), but includes detailed required capabilities based on validated product requirements and operational expectations.

---

## 2. Business Context & Problem Statement

The organization manages parallel digital transformation projects across multiple entities. Existing pain points include:
- Fragmented tracking of projects, agreements, tasks, partners, and follow-ups
- Lack of a secure and professional executive-facing progress view
- Risk of oversharing internal operational details to external stakeholders
- Manual reporting overhead and inconsistent executive updates

The requested product must solve these issues with a clear separation between:
1. **Internal Operations Workspace** (full collaboration and planning)
2. **Executive Dashboard** (read-only, curated, scoped visibility)

---

## 3. Project Objectives

1. Create a centralized system for managing projects, agreements, tasks, entities (organizational units), partners, contacts, and notes.
2. Enable Owners/Admins to publish selected progress updates to an entity-specific executive dashboard.
3. Enforce strict access control so each executive sees only their entity’s data.
4. Provide exportable context packs for internal use and executive-safe sharing.
5. Deliver a professional, minimal, Arabic-optimized UI with strong usability.

---

## 4. Scope of Work

### 4.1 In Scope

- Product discovery validation and technical design
- Full-stack web application delivery
- Authentication and role-based access control
- Row-Level Security (RLS) and multi-tenant isolation
- Internal dashboard + executive dashboard
- Deterministic invite/onboarding workflow for executive users
- Publish workflow from internal tasks to executive-facing updates
- Data import/export capabilities
- Testing, QA, deployment documentation, and handover

### 4.2 Out of Scope (for this phase)

- Native mobile applications
- Public open-data portal
- Advanced AI autonomous agents executing writes to production without approval workflow

---

## 5. Target User Roles

1. **Owner**
- Full team management
- Invite users
- Publish to executive dashboard

2. **Admin**
- Operational management
- Invite users
- Publish to executive dashboard

3. **Member**
- Internal project/task operations
- No invite/publish permissions unless explicitly granted by policy

4. **Executive Viewer**
- Read-only executive dashboard access only
- Must not access internal workspace
- Must be scoped to one entity (or explicit list by policy)

---

## 6. Mandatory Functional Requirements

## FR-1: Internal Workspace (Core Operations)

System shall provide an internal workspace containing:
- Task/project/agreement records with categories and statuses
- Entity and partner management
- Assignment matrix (partner-sector-task mapping)
- Contacts management
- Notes/knowledge base
- Notifications and follow-up queues
- Kanban and list views

### Required internal views and filters
- All tasks
- Portfolio/projects
- Agreements
- Due this week
- Follow-up queue
- Notifications
- Knowledge base
- Matrix/capability view

---

## FR-2: Task UX and Visual Management

System shall support enhanced execution visibility including:
- Category-specific status labels (e.g., Draft, Pending, In Progress, Legal Review, Signed)
- Checklist progress indicator on task cards
- Urgency markers (overdue, urgent, soon)
- Sidebar count badges for major views

---

## FR-3: Executive Dashboard (Separate Experience)

System shall provide a separate executive-facing dashboard endpoint/page with:
- Curated project-level progress cards
- Progress percent, status, achievements, next steps
- Milestones and decision-required indicators
- Read-only access model
- Professional minimal UI

No internal task board details shall be exposed in executive view unless explicitly mapped/published.

---

## FR-4: Executive Publish Workflow

System shall include an internal “publish to executive” flow with:
- Draft and publish states
- Field-level mapping from internal task context to executive dashboard fields
- Preview before publish
- Ability to update previously published records
- Published timestamp and publisher tracking
- Confidence indicator and verification timestamp

---

## FR-5: Stale Publish Detection

System shall detect stale executive-published items and expose visual warnings.

Minimum requirement:
- Configurable stale threshold (default: **7 days**)
- UI badge/indicator for stale published items
- Export/report inclusion of stale publish metrics

---

## FR-6: Deterministic Executive Invitation & Onboarding

System shall provide deterministic onboarding for executive users:
- Owner/Admin selects invited email + target entity from internal UI
- Invited executive does not choose entity during onboarding
- Executive is scoped automatically and cannot discover other entities
- Executive login to internal workspace must be blocked or redirected to executive dashboard

---

## FR-7: Security, Access, and Tenant Isolation

System must enforce:
- Team-scoped data isolation
- Role-based permission checks at API and data layer
- RLS policy enforcement for all core tables
- Segregation between internal operational tables and executive-facing tables

Critical rule:
- `executive_viewer` role must **not** read internal operations tables (tasks/entities/partners/contacts/notifications/knowledge base) except through explicitly allowed executive-facing data paths.

---

## FR-8: Export Context Packs

System shall support configurable Markdown export packs with:
- Scope selection (all, single entity, active only, since last export)
- Depth selection (briefing, working, full)
- Export profile selection:
  - **Internal (full)**
  - **Executive-safe (redacted)**

### Executive-safe export requirements
- Include only executive-published or approved items
- Exclude private/internal notes
- Exclude internal contacts and sensitive operational metadata
- Include executive-safe status/progress snapshot

---

## FR-9: Theming and Arabic UX

System shall provide:
- Arabic-first UX and labels
- Theme toggle with simple Arabic labels (e.g., نهار / ليل)
- Consistent responsive behavior (desktop + mobile)

---

## FR-10: Auditability

System shall capture audit events for critical actions:
- User/member invites
- Executive scope updates
- Publish/draft/update events
- Data deletions and major edits

Audit logs must be team-scoped and queryable by authorized roles.

---

## 7. Data & Security Architecture Requirements

## 7.1 Minimum Data Domains

- Teams
- Team members and roles
- User profiles
- Entities (entities)
- Partners
- Sectors
- Tasks
- Assignments
- Contacts
- Notifications
- Knowledge base
- Executive access scope
- Executive projects / milestones
- Audit events

## 7.2 Required Security Controls

- JWT-based authenticated access
- Server-side authorization checks
- RLS policies with role-aware restrictions
- Soft-delete strategy where needed
- Least privilege for executive users
- Protected functions with strict `security definer` review

## 7.3 Environment & Deployment Controls

- Separate environment configuration (dev/staging/prod)
- Secure key handling and rotation policy
- Migration versioning and rollback plan
- Production-safe deployment runbook

## 7.4 Required Database Coverage & Migration Baseline

Vendor must provide a complete migration strategy that covers at minimum:

1. **Core schema and tenancy**
- Team model and membership model
- User profile team context
- Team-scoped IDs and conflict keys

2. **Operational domain schema**
- `entities`, `partners`, `sectors`, `tasks`, `assignments`
- `contacts`, `knowledge_base`, `notifications`
- Soft-delete fields where applicable

3. **Executive dashboard schema**
- `executive_access_scope`
- `executive_projects` (with publish state, published timestamp, verification timestamp)
- `executive_milestones` or equivalent milestone structure

4. **Authorization functions and policy helpers**
- Team management guard functions (e.g., owner/admin permission checks)
- Invite RPC/function for email-based member onboarding
- Distinct helper for internal-only membership checks vs broad team membership checks

5. **RLS policy set**
- Positive allow-list style policies per table
- Explicit restrictions for `executive_viewer` on internal operational tables
- Explicit allow path for executive-facing data reads only

6. **Data integrity and conflict control**
- Unique constraints required for publish upsert behavior
- Deterministic conflict targets for team-scoped upserts
- Safe fallback behavior documented if legacy constraints exist

7. **Migration QA evidence**
- Proof that all expected tables/functions/policies exist
- Proof that owner/admin can invite/publish
- Proof that executive viewers cannot query internal tables
- Proof that executive scoped access returns only allowed entity data

---

## 8. Non-Functional Requirements (NFRs)

- **NFR-1 Performance:** Core pages load quickly under expected team usage.
- **NFR-2 Reliability:** No data corruption under concurrent edits.
- **NFR-3 Scalability:** Support growth in number of entities and projects.
- **NFR-4 Usability:** Non-technical users can invite executives and publish updates without training-heavy flows.
- **NFR-5 Accessibility:** Reasonable keyboard/focus/accessibility standards for web dashboards.
- **NFR-6 Maintainability:** Clear code structure, migration discipline, and docs.

---

## 9. Implementation Deliverables

Vendor must deliver:

1. **Product & Technical Design Package**
- Architecture diagrams
- Data model/ERD
- Security model and role matrix

2. **Working Application**
- Internal workspace
- Executive dashboard
- Publish/invite/export workflows

3. **Database Migration Set**
- Complete schema and RLS scripts
- Versioned, repeatable migrations

4. **QA & Test Evidence**
- Test plan and execution report
- Critical path validation evidence

5. **Deployment Package**
- Environment setup instructions
- Hosting/deployment guide
- Rollback procedure

6. **Operational Handover**
- Admin guide
- Troubleshooting runbook
- Short training session

---

## 10. Acceptance Criteria (Mandatory)

A proposal will be considered complete only if vendor commits to the following acceptance criteria:

1. **Role Isolation**
- Executive viewer cannot access internal workspace data.

2. **Deterministic Invite**
- Owner/Admin can invite executive and assign entity scope in one guided flow.

3. **Publishing Pipeline**
- Internal record can be drafted/published to executive dashboard and updated safely.

4. **Stale Detection**
- Published records older than stale threshold are flagged in UI and exports.

5. **Export Profiles**
- Internal and executive-safe export profiles produce materially different output as per policy.

6. **Auditability**
- Critical events are logged with actor, action, target, and timestamp.

7. **Arabic UX Quality**
- Professional Arabic labels and coherent visual behavior in all critical flows.

---

## 11. Suggested Delivery Phases

## Phase 1 (MVP)
- Core internal workspace
- Auth + RBAC + RLS
- Entity/partner/task management
- Basic executive dashboard read model

## Phase 2
- Deterministic invite/onboarding
- Publish workflow + preview
- Export context packs
- Visual execution enhancements (progress/urgency/status labels)

## Phase 3
- Stale publish analytics
- Policy-based redacted exports
- Advanced reporting and decision tracking

## 11.1 Requirement Priority Matrix

### P0 (Mandatory for Go-Live)
- Internal workspace with task/entity/partner/contact/knowledge modules
- Team-scoped auth, RBAC, and RLS
- Deterministic executive invite and scope assignment
- Executive dashboard read-only experience
- Publish/draft workflow to executive dashboard
- Export profiles (Internal + Executive-safe)
- Stale publish warning logic and visibility
- Audit trail for critical actions

### P1 (Strongly Recommended in initial contract options)
- Advanced matrix planning and workload balancing
- Rich executive summary cards and trend snapshots
- Configurable stale thresholds by team or entity
- Enhanced policy controls for export redaction templates

### P2 (Future enhancement options)
- AI-assisted task operations with approval gates
- Telegram workflow integration
- Predictive delivery risk and schedule forecasting
- Enterprise SSO and external system integrations

---

## 12. Vendor Proposal Response Format

Vendor must include:

1. **Company Profile & Relevant Case Studies**
- Similar regulated workflow systems

2. **Proposed Architecture**
- Tech stack and rationale
- Data/security approach
- Tradeoffs and alternatives

3. **Execution Plan**
- Team composition
- Milestones and timeline
- Risks and mitigations

4. **QA & Security Plan**
- Testing strategy
- Security validation approach

5. **Commercial Proposal**
- Cost breakdown by phase
- Assumptions
- Support and warranty terms

6. **Post-Go-Live Support Model**
- SLA options
- Incident response

---

## 13. Evaluation Criteria

- Functional coverage against mandatory requirements
- Security and data isolation quality
- UX clarity and Arabic product quality
- Delivery speed and implementation realism
- Maintainability and documentation quality
- Total cost of ownership
- Team capability and domain fit

Recommended weighted example:
- Functional & Technical Fit: 35%
- Security & Data Governance: 20%
- UX/Product Quality: 15%
- Delivery Plan & Team: 15%
- Commercials: 15%

---

## 14. Commercial and Contract Notes

Vendor should quote:
- One-time implementation cost
- Optional recurring support/maintenance
- Optional enhancement backlog pricing

Include assumptions on:
- Hosting ownership
- Third-party service costs
- Change request handling

---

## 15. Future Enhancements Backlog (Post-MVP)

The following features are **not mandatory for initial award** but highly recommended for future productivity gains.

### FE-1: AI-assisted Work Management
- Natural-language task creation/update in app
- AI summarization of project status for executive updates
- Controlled write actions via approval flow

### FE-2: Telegram Integration
- Secure bot for creating/updating tasks
- Daily digest and urgent alerts
- Approval gates for sensitive actions

### FE-3: Advanced Decision Intelligence
- Decision log with risk/impact scoring
- Escalation SLA tracker
- Cross-entity dependency map

### FE-4: Portfolio Analytics
- Entity-level health scores
- Burndown/velocity and bottleneck analysis
- Forecasting for completion and risk

### FE-5: Document & Evidence Layer
- Attach evidence files per milestone/decision
- Versioned evidence approvals
- Secure export bundles for audits

### FE-6: Workflow Automation
- Rule-based reminders and follow-up automation
- Auto-escalation for overdue/high-risk items
- Triggered checklists per template type

### FE-7: Enterprise Readiness
- SSO/IdP integration
- Granular permission policies
- Multi-language support (Arabic/English parity)

---

## 16. Preferred Technical Baseline (Optional but Recommended)

The issuer is open to vendor-proposed stack, but proposals should justify implementation quality against these proven principles:
- Web UI with lightweight, responsive architecture
- Managed Postgres with RLS-capable authorization model
- Explicit migration-based schema lifecycle
- Clear separation of internal vs executive-facing data contracts

If proposing alternative stacks (e.g., Laravel/Payload/other), vendor must provide:
- Migration path
- Security equivalence to RLS model
- Operational complexity comparison

---

## 17. RFP Closing Notes

This procurement prioritizes:
- Security and controlled visibility
- Practical execution UX for small core teams
- Executive reporting reliability

Vendors are encouraged to include practical implementation artifacts (sample architecture, sample role matrix, sample release plan) to demonstrate delivery credibility.
