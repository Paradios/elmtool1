/**
 * Minister Dashboard — Read-only, ministry-scoped, published data only
 * Reads from: minister_projects, minister_milestones, minister_access_scope
 * Role required: minister_viewer (or internal owner/admin with scope)
 */

(function () {
    "use strict";

    /* ─── Config & State ──────────────────────── */
    let supabase = null;
    const state = {
        user: null,
        teamId: null,
        entityId: null,
        entityIds: [],
        entityName: null,
        projects: [],
        milestones: [],
        currentFilter: "all",
    };

    const STATUS_MAP = {
        "On Track": { ar: "على المسار", cls: "ontrack" },
        "At Risk": { ar: "يحتاج متابعة", cls: "atrisk" },
        "Delayed": { ar: "متأخر", cls: "delayed" },
        "Completed": { ar: "مكتمل", cls: "completed" },
    };

    const FRESHNESS = {
        fresh: { ar: "بيانات محدثة", icon: "ph-check-circle", days: 7 },
        aging: { ar: "بيانات تقادمت", icon: "ph-clock", days: 14 },
        stale: { ar: "تحتاج تحديث", icon: "ph-warning", days: Infinity },
    };

    /* ─── Supabase Init ───────────────────────── */
    function initSupabase() {
        if (!window.SUPABASE_CONFIG || !window.supabase) return null;
        try {
            return window.supabase.createClient(
                window.SUPABASE_CONFIG.url,
                window.SUPABASE_CONFIG.anonKey
            );
        } catch (e) {
            console.error("Supabase init failed", e);
            return null;
        }
    }

    /* ─── Auth Flow ───────────────────────────── */
    async function checkAuth() {
        showAuthForm("loading");
        if (!supabase) {
            document.getElementById("m-dashboard").classList.add("hidden");
            document.getElementById("m-auth-gate").classList.remove("hidden");
            showAuthForm("denied");
            return;
        }

        const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
        if (sessionError) {
            console.error("Failed to fetch auth session", sessionError);
        }

        const session = sessionData?.session || null;
        if (!session?.user) {
            state.user = null;
            state.teamId = null;
            state.entityId = null;
            state.entityIds = [];
            state.entityName = null;
            document.getElementById("m-dashboard").classList.add("hidden");
            document.getElementById("m-auth-gate").classList.remove("hidden");
            showAuthForm("login");
            return;
        }

        state.user = session.user;

        // Check minister_viewer role
        const access = await fetchMinisterAccess();
        if (!access) {
            document.getElementById("m-dashboard").classList.add("hidden");
            document.getElementById("m-auth-gate").classList.remove("hidden");
            showAuthForm("denied");
            return;
        }

        state.teamId = access.team_id;
        state.entityIds = access.entity_ids || [];
        state.entityId = state.entityIds[0] || null;

        // Fetch actual entity name(s) for display
        state.entityName = await fetchEntityName(state.entityIds);

        // Show dashboard
        document.getElementById("m-auth-gate").classList.add("hidden");
        document.getElementById("m-dashboard").classList.remove("hidden");

        await loadDashboardData();
    }

    async function fetchMinisterAccess() {
        try {
            // Read scoped access first (RLS allows own scope row only).
            const { data: scopes, error: scopeError } = await supabase
                .from("minister_access_scope")
                .select("team_id, entity_id")
                .eq("user_id", state.user.id);

            if (scopeError || !Array.isArray(scopes) || scopes.length === 0) {
                return null;
            }

            // Constrain one dashboard session to one team scope.
            const teamId = scopes[0].team_id;
            const entityIds = Array.from(
                new Set(
                    scopes
                        .filter((row) => row.team_id === teamId)
                        .map((row) => row.entity_id)
                        .filter(Boolean)
                )
            );
            if (entityIds.length === 0) return null;

            // Allow either minister_viewer or internal owner/admin.
            const { data: isViewer, error: viewerError } = await supabase.rpc("is_minister_viewer", {
                target_team_id: teamId
            });
            const { data: canManage, error: manageError } = await supabase.rpc("can_manage_team", {
                target_team_id: teamId
            });
            if (viewerError || manageError || (!isViewer && !canManage)) return null;

            return {
                team_id: teamId,
                entity_ids: entityIds
            };
        } catch (e) {
            console.error("Minister access check failed", e);
            return null;
        }
    }

    async function fetchEntityName(entityIds) {
        if (!supabase || !entityIds || entityIds.length === 0) return "—";
        try {
            // Fetch entity names from minister_projects (published data only)
            // This avoids needing access to the internal entities table
            const { data } = await supabase
                .from("minister_projects")
                .select("entity_id, title")
                .eq("team_id", state.teamId)
                .eq("publish_state", "published")
                .is("deleted_at", null)
                .in("entity_id", entityIds)
                .limit(1);

            // If we have published projects, we can use them to identify the ministry
            // But entity names aren't on minister_projects — try entities table directly
            const { data: entities } = await supabase
                .from("entities")
                .select("id, name")
                .in("id", entityIds);

            if (entities && entities.length > 0) {
                if (entities.length === 1) return entities[0].name;
                return entities.map((e) => e.name).join(" · ");
            }
            return "الجهة المختصة";
        } catch (e) {
            console.warn("Could not fetch entity name:", e);
            return "الجهة المختصة";
        }
    }

    function showAuthForm(which) {
        ["login", "sent", "loading", "denied"].forEach((f) => {
            const el = document.getElementById(`m-auth-form-${f}`);
            if (el) el.classList.toggle("hidden", f !== which);
        });
    }

    /* ─── Data Loading ────────────────────────── */
    async function loadDashboardData() {
        if (!supabase || !state.teamId || !Array.isArray(state.entityIds) || state.entityIds.length === 0) {
            state.projects = [];
            state.milestones = [];
            renderAll();
            return;
        }

        try {
            const { data: projects, error: projectsError } = await supabase
                .from("minister_projects")
                .select(
                    [
                        "id",
                        "team_id",
                        "entity_id",
                        "source_task_id",
                        "title",
                        "progress_percent",
                        "dashboard_status",
                        "achievement_summary",
                        "next_step_summary",
                        "next_milestone_name",
                        "next_milestone_date",
                        "decision_required",
                        "decision_title",
                        "decision_due_date",
                        "decision_impact",
                        "last_verified_at",
                        "confidence",
                        "publish_state",
                        "published_at",
                        "updated_at",
                        "created_at"
                    ].join(",")
                )
                .eq("team_id", state.teamId)
                .eq("publish_state", "published")
                .is("deleted_at", null)
                .in("entity_id", state.entityIds)
                .order("updated_at", { ascending: false });

            if (projectsError) {
                console.error("Failed to load minister projects", projectsError);
                state.projects = [];
                state.milestones = [];
                renderAll();
                return;
            }

            state.projects = Array.isArray(projects) ? projects : [];
            const projectIds = new Set(state.projects.map((p) => p.id));
            if (projectIds.size === 0) {
                state.milestones = [];
                renderAll();
                return;
            }

            const { data: milestones, error: milestonesError } = await supabase
                .from("minister_milestones")
                .select("id, project_id, name, due_date, status, public_note, sort_order, updated_at, created_at")
                .eq("team_id", state.teamId)
                .is("deleted_at", null)
                .in("project_id", Array.from(projectIds))
                .order("sort_order", { ascending: true })
                .order("due_date", { ascending: true });

            if (milestonesError) {
                console.error("Failed to load minister milestones", milestonesError);
                state.milestones = [];
            } else {
                state.milestones = Array.isArray(milestones)
                    ? milestones.filter((m) => projectIds.has(m.project_id))
                    : [];
            }

            renderAll();
        } catch (e) {
            console.error("Failed to load dashboard data", e);
            state.projects = [];
            state.milestones = [];
            renderAll();
        }
    }

    /* ─── Rendering ───────────────────────────── */
    function renderAll() {
        renderHero();
        renderKPIs();
        renderProjects();
        renderAchievements();
        renderDecisions();
        renderTimeline();
    }

    function renderHero() {
        const el = (id) => document.getElementById(id);
        el("m-hero-ministry").textContent = state.entityName || "—";
        el("m-ministry-name").textContent = state.entityName || "—";

        // Reporting period
        const now = new Date();
        const monthNames = [
            "يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو",
            "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"
        ];
        el("m-reporting-period").textContent =
            `${monthNames[now.getMonth()]} ${now.getFullYear()}`;

        // Last update
        const latestUpdate = state.projects.reduce((latest, p) => {
            const d = new Date(p.updated_at || p.created_at);
            return d > latest ? d : latest;
        }, new Date(0));

        if (latestUpdate.getTime() > 0) {
            el("m-last-update").textContent = formatRelativeDate(latestUpdate);
        }

        // Data quality badge
        const freshness = computeOverallFreshness();
        const badge = el("m-data-quality-badge");
        badge.className = `m-meta-item m-freshness-badge ${freshness}`;
        badge.querySelector("i").className = `ph ${FRESHNESS[freshness].icon}`;
        badge.querySelector("span").textContent = FRESHNESS[freshness].ar;

        // Global freshness in topbar
        const globalFresh = document.getElementById("m-global-freshness");
        globalFresh.className = `m-freshness-indicator ${freshness}`;
        globalFresh.querySelector(".m-freshness-label").textContent = FRESHNESS[freshness].ar;
    }

    function renderKPIs() {
        const published = state.projects;
        const active = published.filter((p) => p.dashboard_status !== "Completed");

        document.getElementById("kpi-total").textContent = active.length;
        document.getElementById("kpi-ontrack").textContent =
            published.filter((p) => p.dashboard_status === "On Track").length;
        document.getElementById("kpi-atrisk").textContent =
            published.filter((p) => p.dashboard_status === "At Risk").length;
        document.getElementById("kpi-delayed").textContent =
            published.filter((p) => p.dashboard_status === "Delayed").length;
        document.getElementById("kpi-decisions").textContent =
            published.filter((p) => p.decision_required).length;

        // Animate values
        document.querySelectorAll(".m-kpi-value").forEach((el) => {
            el.style.animation = "none";
            void el.offsetHeight; // reflow
            el.style.animation = "m-countUp 0.4s var(--m-ease) both";
        });
    }

    function renderProjects() {
        const grid = document.getElementById("m-projects-grid");
        const empty = document.getElementById("m-projects-empty");
        const countEl = document.getElementById("m-portfolio-count");

        const filtered = getFilteredProjects();
        countEl.textContent = `${filtered.length} مشروع`;

        if (filtered.length === 0) {
            grid.innerHTML = "";
            empty.classList.remove("hidden");
            return;
        }

        empty.classList.add("hidden");
        grid.innerHTML = filtered.map((p) => renderProjectCard(p)).join("");
    }

    function renderProjectCard(p) {
        const st = STATUS_MAP[p.dashboard_status] || STATUS_MAP["On Track"];
        const milestones = state.milestones.filter((m) => m.project_id === p.id);
        const nextMilestone = milestones.find(
            (m) => m.status !== "completed" && new Date(m.due_date) >= new Date()
        );
        const freshness = computeFreshness(p.last_verified_at);

        return `
        <div class="m-project-card status-${st.cls}" onclick="ministerApp.openProject('${esc(p.id)}')">
            <div class="m-project-card-header">
                <span class="m-project-title">${esc(p.title)}</span>
                <span class="m-project-status-badge m-badge-${st.cls}">${st.ar}</span>
            </div>
            <div class="m-project-progress">
                <div class="m-progress-header">
                    <span class="m-progress-label">التقدم</span>
                    <span class="m-progress-value">${p.progress_percent || 0}%</span>
                </div>
                <div class="m-progress-bar">
                    <div class="m-progress-fill" style="width: ${p.progress_percent || 0}%"></div>
                </div>
            </div>
            <div class="m-project-details">
                ${p.achievement_summary ? `
                <div class="m-project-detail-row">
                    <i class="ph ph-trophy"></i>
                    <span>${esc(p.achievement_summary)}</span>
                </div>` : ""}
                ${p.next_step_summary ? `
                <div class="m-project-detail-row">
                    <i class="ph ph-arrow-circle-left"></i>
                    <span>${esc(p.next_step_summary)}</span>
                </div>` : ""}
            </div>
            <div class="m-project-card-footer">
                ${nextMilestone ? `
                <div class="m-project-milestone">
                    <i class="ph ph-flag-pennant"></i>
                    <span>${esc(nextMilestone.name)} — ${formatDate(nextMilestone.due_date)}</span>
                </div>` : `<span></span>`}
                <div style="display:flex;align-items:center;gap:8px;">
                    ${p.decision_required ? `
                    <span class="m-project-decision-flag">
                        <i class="ph ph-seal-warning"></i> قرار مطلوب
                    </span>` : ""}
                    <span class="m-project-confidence">
                        <i class="ph ph-${freshness === 'fresh' ? 'check-circle' : freshness === 'aging' ? 'clock' : 'warning'}"></i>
                        ${p.confidence === "verified" ? "موثق" : "تقديري"}
                    </span>
                </div>
            </div>
        </div>`;
    }

    function renderAchievements() {
        const feed = document.getElementById("m-achievements-feed");
        const empty = document.getElementById("m-achievements-empty");

        const achievements = state.projects
            .filter((p) => p.achievement_summary)
            .sort((a, b) => new Date(b.published_at || b.updated_at) - new Date(a.published_at || a.updated_at))
            .slice(0, 10);

        if (achievements.length === 0) {
            feed.innerHTML = "";
            empty.classList.remove("hidden");
            return;
        }

        empty.classList.add("hidden");
        feed.innerHTML = achievements
            .map(
                (p) => `
            <div class="m-achievement-item">
                <div class="m-achievement-icon"><i class="ph ph-check-fat"></i></div>
                <div class="m-achievement-content">
                    <div class="m-achievement-project">${esc(p.title)}</div>
                    <div class="m-achievement-text">${esc(p.achievement_summary)}</div>
                    <div class="m-achievement-date">${formatRelativeDate(new Date(p.published_at || p.updated_at))}</div>
                </div>
            </div>`
            )
            .join("");
    }

    function renderDecisions() {
        const grid = document.getElementById("m-decisions-grid");
        const empty = document.getElementById("m-decisions-empty");
        const section = document.getElementById("m-decisions-section");

        const decisions = state.projects.filter((p) => p.decision_required);

        if (decisions.length === 0) {
            grid.innerHTML = "";
            empty.classList.remove("hidden");
            // Hide entire section if no decisions
            section.style.display = decisions.length === 0 && state.projects.length > 0 ? "none" : "";
            if (state.projects.length === 0) section.style.display = "none";
            return;
        }

        section.style.display = "";
        empty.classList.add("hidden");
        grid.innerHTML = decisions
            .map(
                (p) => `
            <div class="m-decision-card">
                <div class="m-decision-title">${esc(p.decision_title || "قرار مطلوب")}</div>
                ${p.decision_impact ? `
                <div class="m-decision-reason">${esc(p.decision_impact)}</div>` : ""}
                <div class="m-decision-meta">
                    ${p.decision_due_date ? `
                    <div class="m-decision-meta-item ${isOverdue(p.decision_due_date) ? 'urgent' : ''}">
                        <i class="ph ph-calendar"></i>
                        <span>${formatDate(p.decision_due_date)}</span>
                    </div>` : ""}
                </div>
                ${p.decision_impact ? `
                <div class="m-decision-impact">
                    <i class="ph ph-warning-circle"></i>
                    <span>في حال التأخير: ${esc(p.decision_impact)}</span>
                </div>` : ""}
                <div class="m-decision-project-ref">
                    <i class="ph ph-briefcase"></i> ${esc(p.title)}
                </div>
            </div>`
            )
            .join("");
    }

    function renderTimeline() {
        const container30 = document.getElementById("m-timeline-30-items");
        const container60 = document.getElementById("m-timeline-60-items");
        const container90 = document.getElementById("m-timeline-90-items");
        const empty = document.getElementById("m-timeline-empty");
        const segment30 = document.getElementById("m-timeline-30");
        const segment60 = document.getElementById("m-timeline-60");
        const segment90 = document.getElementById("m-timeline-90");

        const now = new Date();
        const d30 = addDays(now, 30);
        const d60 = addDays(now, 60);
        const d90 = addDays(now, 90);

        // Collect milestones + next steps with dates
        const timelineItems = [];

        // From milestones
        state.milestones.forEach((m) => {
            if (!m.due_date || m.status === "completed") return;
            const project = state.projects.find((p) => p.id === m.project_id);
            if (!project) return;
            timelineItems.push({
                date: new Date(m.due_date),
                name: m.name,
                project: project.title,
                note: m.public_note || "",
                type: "milestone",
            });
        });

        // From next_milestone_date on projects
        state.projects.forEach((p) => {
            if (!p.next_milestone_date || p.dashboard_status === "Completed") return;
            // Avoid duplication if milestone already added
            const alreadyAdded = timelineItems.some(
                (t) => t.project === p.title && t.date.getTime() === new Date(p.next_milestone_date).getTime()
            );
            if (!alreadyAdded) {
                timelineItems.push({
                    date: new Date(p.next_milestone_date),
                    name: p.next_milestone_name || "معلم قادم",
                    project: p.title,
                    note: p.next_step_summary || "",
                    type: "project-milestone",
                });
            }
        });

        // Sort by date
        timelineItems.sort((a, b) => a.date - b.date);

        // Bin into 30/60/90
        const items30 = timelineItems.filter((t) => t.date >= now && t.date <= d30);
        const items60 = timelineItems.filter((t) => t.date > d30 && t.date <= d60);
        const items90 = timelineItems.filter((t) => t.date > d60 && t.date <= d90);

        const renderItems = (items) =>
            items
                .map(
                    (t) => `
                <div class="m-timeline-item">
                    <div class="m-timeline-item-date">${formatDate(t.date)}</div>
                    <div class="m-timeline-item-content">
                        <div class="m-timeline-item-project">${esc(t.project)}</div>
                        <div class="m-timeline-item-name">${esc(t.name)}</div>
                        ${t.note ? `<div class="m-timeline-item-note">${esc(t.note)}</div>` : ""}
                    </div>
                </div>`
                )
                .join("");

        container30.innerHTML = renderItems(items30);
        container60.innerHTML = renderItems(items60);
        container90.innerHTML = renderItems(items90);

        segment30.style.display = items30.length ? "" : "none";
        segment60.style.display = items60.length ? "" : "none";
        segment90.style.display = items90.length ? "" : "none";

        const totalItems = items30.length + items60.length + items90.length;
        empty.classList.toggle("hidden", totalItems > 0);
        document.getElementById("m-timeline").classList.toggle("hidden", totalItems === 0);
    }

    /* ─── Filtering ───────────────────────────── */
    function getFilteredProjects() {
        const filter = state.currentFilter;
        if (filter === "all") return state.projects;
        if (filter === "decisions") return state.projects.filter((p) => p.decision_required);
        return state.projects.filter((p) => p.dashboard_status === filter);
    }

    /* ─── Project Detail Drawer ───────────────── */
    function openProject(id) {
        const project = state.projects.find((p) => p.id === id);
        if (!project) return;

        const st = STATUS_MAP[project.dashboard_status] || STATUS_MAP["On Track"];
        const milestones = state.milestones.filter((m) => m.project_id === id);

        const body = document.getElementById("m-drawer-body");
        document.getElementById("m-drawer-title").textContent = project.title;

        body.innerHTML = `
            <div class="m-detail-section">
                <div class="m-detail-section-title">الحالة العامة</div>
                <div class="m-detail-field">
                    <span class="m-detail-field-label">الحالة</span>
                    <span class="m-detail-field-value">
                        <span class="m-project-status-badge m-badge-${st.cls}">${st.ar}</span>
                    </span>
                </div>
                <div class="m-detail-field">
                    <span class="m-detail-field-label">التقدم</span>
                    <span class="m-detail-field-value">${project.progress_percent || 0}%</span>
                </div>
                <div class="m-detail-field">
                    <span class="m-detail-field-label">مستوى الثقة</span>
                    <span class="m-detail-field-value">${project.confidence === "verified" ? "موثق ✓" : "تقديري ~"}</span>
                </div>
                <div class="m-detail-field">
                    <span class="m-detail-field-label">آخر تحقق</span>
                    <span class="m-detail-field-value">${project.last_verified_at ? formatRelativeDate(new Date(project.last_verified_at)) : "—"}</span>
                </div>
            </div>

            ${project.achievement_summary ? `
            <div class="m-detail-section">
                <div class="m-detail-section-title">الإنجاز الأخير</div>
                <p style="font-size:0.875rem;color:var(--m-text);line-height:1.7;">${esc(project.achievement_summary)}</p>
            </div>` : ""}

            ${project.next_step_summary ? `
            <div class="m-detail-section">
                <div class="m-detail-section-title">الخطوة التالية</div>
                <p style="font-size:0.875rem;color:var(--m-text);line-height:1.7;">${esc(project.next_step_summary)}</p>
            </div>` : ""}

            ${project.decision_required ? `
            <div class="m-detail-section">
                <div class="m-detail-section-title" style="color:var(--m-gold);">قرار مطلوب</div>
                <div class="m-detail-field">
                    <span class="m-detail-field-label">العنوان</span>
                    <span class="m-detail-field-value">${esc(project.decision_title || "—")}</span>
                </div>
                ${project.decision_due_date ? `
                <div class="m-detail-field">
                    <span class="m-detail-field-label">الموعد</span>
                    <span class="m-detail-field-value ${isOverdue(project.decision_due_date) ? 'urgent' : ''}">${formatDate(project.decision_due_date)}</span>
                </div>` : ""}
                ${project.decision_impact ? `
                <div class="m-detail-field">
                    <span class="m-detail-field-label">أثر التأخير</span>
                    <span class="m-detail-field-value" style="color:var(--m-red);">${esc(project.decision_impact)}</span>
                </div>` : ""}
            </div>` : ""}

            ${milestones.length > 0 ? `
            <div class="m-detail-section">
                <div class="m-detail-section-title">المعالم</div>
                ${milestones.map((m) => `
                    <div class="m-detail-field" style="margin-bottom:var(--m-sp-2);">
                        <span class="m-detail-field-label" style="min-width:auto;">
                            <i class="ph ph-flag-pennant" style="color:var(--m-text-muted);"></i>
                        </span>
                        <span class="m-detail-field-value">
                            ${esc(m.name)}
                            <span style="color:var(--m-text-muted);font-size:0.75rem;margin-right:8px;">
                                ${m.due_date ? formatDate(m.due_date) : "—"}
                                ${m.status === "completed" ? " ✓" : ""}
                            </span>
                            ${m.public_note ? `<br><span style="color:var(--m-text-secondary);font-size:0.8125rem;">${esc(m.public_note)}</span>` : ""}
                        </span>
                    </div>`).join("")}
            </div>` : ""}
        `;

        document.getElementById("m-project-drawer").classList.remove("hidden");
    }

    function closeDrawer() {
        document.getElementById("m-project-drawer").classList.add("hidden");
    }

    /* ─── Freshness Logic ─────────────────────── */
    function computeFreshness(lastVerifiedAt) {
        if (!lastVerifiedAt) return "stale";
        const days = daysBetween(new Date(lastVerifiedAt), new Date());
        if (days <= 7) return "fresh";
        if (days <= 14) return "aging";
        return "stale";
    }

    function computeOverallFreshness() {
        if (state.projects.length === 0) return "fresh";
        const freshnessValues = state.projects.map((p) =>
            computeFreshness(p.last_verified_at)
        );
        if (freshnessValues.includes("stale")) return "stale";
        if (freshnessValues.includes("aging")) return "aging";
        return "fresh";
    }

    /* ─── Utilities ───────────────────────────── */
    function esc(str) {
        if (!str) return "";
        const div = document.createElement("div");
        div.textContent = str;
        return div.innerHTML;
    }

    function formatDate(dateStr) {
        if (!dateStr) return "—";
        const d = new Date(dateStr);
        return d.toLocaleDateString("ar-SA", {
            year: "numeric",
            month: "short",
            day: "numeric",
        });
    }

    function formatRelativeDate(date) {
        const now = new Date();
        const diffMs = now - date;
        const diffMins = Math.floor(diffMs / 60000);
        const diffHours = Math.floor(diffMs / 3600000);
        const diffDays = Math.floor(diffMs / 86400000);

        if (diffMins < 1) return "الآن";
        if (diffMins < 60) return `منذ ${diffMins} دقيقة`;
        if (diffHours < 24) return `منذ ${diffHours} ساعة`;
        if (diffDays < 7) return `منذ ${diffDays} يوم`;
        return formatDate(date);
    }

    function daysBetween(d1, d2) {
        return Math.floor(Math.abs(d2 - d1) / 86400000);
    }

    function addDays(date, days) {
        const d = new Date(date);
        d.setDate(d.getDate() + days);
        return d;
    }

    function isOverdue(dateStr) {
        if (!dateStr) return false;
        return new Date(dateStr) < new Date();
    }

    /* ─── Theme Toggle ────────────────────────── */
    function updateThemeToggleUi() {
        const btn = document.getElementById("m-theme-toggle-btn");
        if (!btn) return;
        const icon = btn.querySelector("i");
        const current = document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
        const isDark = current === "dark";
        if (icon) {
            icon.className = `ph ${isDark ? "ph-moon-stars" : "ph-sun-dim"}`;
        }
        const label = isDark ? "ليل" : "نهار";
        btn.title = label;
        btn.setAttribute("aria-label", label);
    }

    function toggleTheme() {
        const current = document.documentElement.getAttribute("data-theme");
        const next = current === "dark" ? "light" : "dark";
        document.documentElement.setAttribute("data-theme", next);
        localStorage.setItem("minister-theme", next);
        updateThemeToggleUi();
    }

    function applyStoredTheme() {
        const stored = localStorage.getItem("minister-theme");
        if (stored) {
            document.documentElement.setAttribute("data-theme", stored);
        }
        updateThemeToggleUi();
    }

    /* ─── Print ───────────────────────────────── */
    function printDashboard() {
        window.print();
    }

    /* ─── Public API ──────────────────────────── */
    window.ministerApp = {
        submitLogin: async () => {
            if (!supabase) {
                alert("تعذر الاتصال بالخادم.");
                return;
            }

            const email = document.getElementById("m-auth-email").value.trim();
            const password = (document.getElementById("m-auth-password")?.value || "").trim();
            const usePassword = password.length > 0;
            if (!email) return;

            const btn = document.getElementById("m-auth-submit");
            btn.disabled = true;
            btn.innerHTML = usePassword
                ? '<i class="ph ph-spinner ph-spin"></i> جاري تسجيل الدخول...'
                : '<i class="ph ph-spinner ph-spin"></i> جاري الإرسال...';

            try {
                let error = null;
                if (usePassword) {
                    const res = await supabase.auth.signInWithPassword({ email, password });
                    error = res.error;
                } else {
                    const res = await supabase.auth.signInWithOtp({
                        email,
                        options: {
                            emailRedirectTo: `${window.location.origin}/minister/`,
                        },
                    });
                    error = res.error;
                }
                if (error) {
                    const rawMessage = String(error.message || "");
                    const lowered = rawMessage.toLowerCase();
                    if (usePassword) {
                        const badCreds =
                            lowered.includes("invalid login credentials") ||
                            lowered.includes("invalid_credentials") ||
                            lowered.includes("email not confirmed");
                        if (badCreds) {
                            alert("بيانات الدخول غير صحيحة أو الحساب غير مفعل.");
                        } else {
                            alert("تعذر تسجيل الدخول: " + rawMessage);
                        }
                        btn.disabled = false;
                        btn.innerHTML = '<i class="ph ph-sign-in"></i> تسجيل الدخول / إرسال رابط';
                        return;
                    }
                    const rateLimited =
                        lowered.includes("rate") ||
                        lowered.includes("limit") ||
                        lowered.includes("too many") ||
                        lowered.includes("over_email_send_rate_limit");
                    if (rateLimited) {
                        alert("تم تجاوز حد إرسال البريد حالياً. استخدم رابط الدخول الذي يعمل مسبقاً أو انتظر إعادة المحاولة.");
                    } else {
                        alert("حدث خطأ: " + rawMessage);
                    }
                    btn.disabled = false;
                    btn.innerHTML = '<i class="ph ph-sign-in"></i> تسجيل الدخول / إرسال رابط';
                    return;
                }
                if (usePassword) {
                    showAuthForm("loading");
                    return;
                }
                btn.innerHTML = '<i class="ph ph-sign-in"></i> تسجيل الدخول / إرسال رابط';
                showAuthForm("sent");
            } catch (e) {
                alert("حدث خطأ غير متوقع");
                btn.disabled = false;
                btn.innerHTML = '<i class="ph ph-sign-in"></i> تسجيل الدخول / إرسال رابط';
            }
        },

        showLoginForm: () => {
            const passwordInput = document.getElementById("m-auth-password");
            if (passwordInput) passwordInput.value = "";
            showAuthForm("login");
        },

        logout: async () => {
            if (supabase) await supabase.auth.signOut();
            state.user = null;
            state.teamId = null;
            state.entityId = null;
            state.entityIds = [];
            document.getElementById("m-dashboard").classList.add("hidden");
            document.getElementById("m-auth-gate").classList.remove("hidden");
            showAuthForm("login");
        },

        filterProjects: (filter) => {
            state.currentFilter = filter;
            document.querySelectorAll(".m-filter-chip").forEach((chip) => {
                chip.classList.toggle("active", chip.dataset.filter === filter);
            });
            renderProjects();
        },

        openProject,
        closeDrawer,
        toggleTheme,
        printDashboard,
    };

    /* ─── Init ────────────────────────────────── */
    applyStoredTheme();

    // Listen for auth state changes (handles magic link redirect)
    document.addEventListener("DOMContentLoaded", () => {
        updateThemeToggleUi();
        supabase = initSupabase();
        const emailInput = document.getElementById("m-auth-email");
        const passwordInput = document.getElementById("m-auth-password");
        [emailInput, passwordInput].forEach((el) => {
            if (!el) return;
            el.addEventListener("keydown", (e) => {
                if (e.key === "Enter") {
                    e.preventDefault();
                    void window.ministerApp.submitLogin();
                }
            });
        });
        if (supabase) {
            supabase.auth.onAuthStateChange((event, session) => {
                if (event === "SIGNED_IN" && session?.user) {
                    state.user = session.user;
                    void checkAuth();
                }
            });
        }
        void checkAuth();
    });

    // Close drawer on overlay click
    document.addEventListener("click", (e) => {
        const drawer = document.getElementById("m-project-drawer");
        if (e.target === drawer) closeDrawer();
    });

    // Close drawer on Escape
    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape") closeDrawer();
    });
})();
