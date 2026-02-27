/**
 * Project Tracker App Logic
 */

const CANONICAL_SECTORS = [
    // ─── Domain sectors (appear in partner matrix) ───
    {
        key: "general",
        label: "عام",
        type: "domain",
        aliases: ["general", "عام", "other", "misc", "متنوع"]
    },
    {
        key: "consulting",
        label: "استشارات",
        type: "domain",
        aliases: ["consulting", "consultancy", "advisory", "استشارات", "استشاري", "استشارية"]
    },
    {
        key: "planning",
        label: "تخطيط",
        type: "domain",
        aliases: ["planning", "plan", "pm", "pmo", "تخطيط", "ادارة مشروع", "project management"]
    },
    {
        key: "strategy",
        label: "استراتيجية",
        type: "domain",
        aliases: ["strategy", "strategic", "استراتيجية", "استراتيجيات", "strategic development"]
    },
    {
        key: "infra",
        label: "بنية تحتية",
        type: "domain",
        aliases: ["infra", "infrastructure", "بنية تحتية", "datacenter", "hosting"]
    },
    {
        key: "network",
        label: "شبكات",
        type: "domain",
        aliases: ["network", "networks", "networking", "شبكات", "lan", "wan"]
    },
    {
        key: "electricity",
        label: "كهرباء",
        type: "domain",
        aliases: ["electric", "electricity", "power", "كهرباء"]
    },
    {
        key: "software",
        label: "برمجيات",
        type: "domain",
        aliases: ["software", "development", "dev", "tech", "برمجيات", "تقني", "tech development"]
    },
    {
        key: "web",
        label: "تطوير ويب",
        type: "domain",
        aliases: ["web", "website", "web dev", "web development", "تطوير ويب", "موقع"]
    },
    {
        key: "mobile",
        label: "تطبيقات",
        type: "domain",
        aliases: ["mobile", "app", "app dev", "app development", "تطبيقات", "برمجة تطبيقات"]
    },
    {
        key: "erp",
        label: "ERP",
        type: "domain",
        aliases: ["erp", "enterprise resource planning", "موارد مؤسسية", "نظام موارد"]
    },
    {
        key: "data",
        label: "بيانات",
        type: "domain",
        aliases: ["data", "database", "analytics", "bi", "بيانات", "تحليلات", "ذكاء اعمال"]
    },
    {
        key: "ocr",
        label: "OCR",
        type: "domain",
        aliases: ["ocr", "optical character recognition", "استخراج نص", "تعرف بصري"]
    },
    {
        key: "archiving",
        label: "أرشفة",
        type: "domain",
        aliases: ["archiving", "archive", "ارشفة", "أرشفة", "digitization", "scan"]
    },
    {
        key: "security",
        label: "أمن",
        type: "domain",
        aliases: ["security", "cybersecurity", "امن", "أمن", "soc", "siem"]
    },
    {
        key: "operations",
        label: "تشغيل",
        type: "domain",
        aliases: ["operations", "ops", "operation", "تشغيل", "run"]
    },
    {
        key: "recruiting",
        label: "توظيف",
        type: "domain",
        aliases: ["recruiting", "recruitment", "hiring", "توظيف", "موارد بشرية"]
    },
    {
        key: "lms",
        label: "LMS",
        type: "domain",
        aliases: ["lms", "learning management", "training platform", "منصة تعليم"]
    },
    {
        key: "digital-transformation",
        label: "تحول رقمي",
        type: "domain",
        aliases: ["digital transformation", "dx", "تحول رقمي"]
    },

    // ─── Activity sectors (team work types — excluded from partner matrix) ───
    {
        key: "legal",
        label: "قانوني",
        type: "activity",
        aliases: ["legal", "قانوني", "قانونية", "law", "contract review", "مراجعة عقود", "عقود", "contracts"]
    },
    {
        key: "business-case",
        label: "حالة عمل",
        type: "activity",
        aliases: ["business case", "business-case", "حالة عمل", "حالة أعمال", "bc", "feasibility", "جدوى", "دراسة جدوى"]
    },
    {
        key: "use-case",
        label: "حالة استخدام",
        type: "activity",
        aliases: ["use case", "use-case", "حالة استخدام", "سيناريو", "scenario", "user story"]
    },
    {
        key: "presentation",
        label: "عرض تقديمي",
        type: "activity",
        aliases: ["presentation", "عرض", "عرض تقديمي", "ppt", "deck", "slide", "slides", "pitch"]
    },
    {
        key: "follow-up",
        label: "متابعة",
        type: "activity",
        aliases: ["follow up", "follow-up", "followup", "متابعة", "تنسيق", "coordination", "chase"]
    },
    {
        key: "partnership",
        label: "شراكة",
        type: "activity",
        aliases: ["partnership", "شراكة", "شراكات", "partner development", "alliance", "تحالف"]
    },
    {
        key: "biz-analysis",
        label: "تحليل أعمال",
        type: "activity",
        aliases: ["business analysis", "biz analysis", "تحليل أعمال", "تحليل اعمال", "ba", "requirements", "متطلبات"]
    },
    {
        key: "biz-dev",
        label: "تطوير أعمال",
        type: "activity",
        aliases: ["business development", "biz dev", "bd", "تطوير أعمال", "تطوير اعمال", "growth"]
    },
    {
        key: "research",
        label: "بحث ودراسة",
        type: "activity",
        aliases: ["research", "بحث", "دراسة", "study", "benchmark", "benchmarking", "مقارنة معيارية"]
    },
    {
        key: "procurement",
        label: "مشتريات",
        type: "activity",
        aliases: ["procurement", "مشتريات", "rfq", "rfp", "tender", "مناقصة", "عرض أسعار", "quotation"]
    }
];

// Lookup: sector key → type ("domain" or "activity")
const SECTOR_TYPE_MAP = new Map(
    CANONICAL_SECTORS.map((s) => [s.key, s.type || "domain"])
);

function getSectorType(sectorKey) {
    return SECTOR_TYPE_MAP.get(sectorKey) || "domain";
}

function isDomainSector(sectorKey) {
    // Custom (auto-generated) sector keys from unrecognized tags (MOU, NDA, etc.)
    // should NOT appear as domain sectors in the partner matrix.
    if (typeof sectorKey === "string" && sectorKey.startsWith("custom_")) {
        // Only treat as domain if explicitly registered in SECTOR_TYPE_MAP
        return SECTOR_TYPE_MAP.get(sectorKey) === "domain";
    }
    return getSectorType(sectorKey) !== "activity";
}

const CANONICAL_SECTOR_LABELS = new Map(
    CANONICAL_SECTORS.map((sector) => [sector.key, sector.label])
);

const SECTOR_ALIAS_MAP = buildSectorAliasMap();

// Model & Default State
const DEFAULT_DOC = {
    entities: [],
    partners: [],
    tasks: [],
    sectors: CANONICAL_SECTORS.map((sector) => ({ key: sector.key, label: sector.label, type: sector.type || "domain" })),
    assignments: [],
    contacts: [],
    knowledgeBase: [],
    notifications: [],
    theme: "light"
};

function cloneDefaultDoc() {
    return JSON.parse(JSON.stringify(DEFAULT_DOC));
}

const COLUMNS = [
    { id: "Now", title: "الآن (Now)", color: "var(--status-now)" },
    { id: "Waiting", title: "بانتظار طرف آخر (Waiting)", color: "var(--status-waiting)" },
    { id: "Review", title: "قيد المراجعة (Review)", color: "var(--status-review)" },
    { id: "Done", title: "مكتمل (Done)", color: "var(--status-done)" },
    { id: "On Hold", title: "معلق (On Hold)", color: "var(--status-hold)" }
];
const MINISTER_STALE_SYNC_DAYS = 7;

const CATEGORY_STATUS_LABELS = {
    Task: {
        Now: { label: "Pending", tone: "pending" },
        Waiting: { label: "Blocked", tone: "blocked" },
        Review: { label: "Review", tone: "review" },
        Done: { label: "Completed", tone: "completed" },
        "On Hold": { label: "On Hold", tone: "hold" }
    },
    Project: {
        Now: { label: "In Progress", tone: "progress" },
        Waiting: { label: "Pending Dependency", tone: "pending" },
        Review: { label: "Steering Review", tone: "review" },
        Done: { label: "Delivered", tone: "completed" },
        "On Hold": { label: "On Hold", tone: "hold" }
    },
    Agreement: {
        Now: { label: "Draft", tone: "draft" },
        Waiting: { label: "Pending Signature", tone: "pending" },
        Review: { label: "Legal Review", tone: "review" },
        Done: { label: "Signed", tone: "completed" },
        "On Hold": { label: "On Hold", tone: "hold" }
    },
    Meeting: {
        Now: { label: "Scheduled", tone: "scheduled" },
        Waiting: { label: "Pending Confirmation", tone: "pending" },
        Review: { label: "Minutes Review", tone: "review" },
        Done: { label: "Closed", tone: "completed" },
        "On Hold": { label: "Deferred", tone: "hold" }
    },
    Visit: {
        Now: { label: "Planned", tone: "scheduled" },
        Waiting: { label: "Pending Access", tone: "pending" },
        Review: { label: "Findings Review", tone: "review" },
        Done: { label: "Completed", tone: "completed" },
        "On Hold": { label: "Rescheduled", tone: "hold" }
    }
};

let store = cloneDefaultDoc();
let currentLayout = "kanban";
let currentView = "all-tasks";
let currentMatrixMode = "capability";
let currentFilter = {
    entityId: null,
    partnerId: null,
    sectorKey: null
};
const SUPABASE_SYNC_DELAY_MS = 350;

const supabaseSyncState = {
    client: null,
    enabled: false,
    hydrated: false,
    hydrating: false,
    syncInFlight: false,
    syncQueued: false,
    syncTimer: null,
    contactsSchemaMissingNotified: false,
    notificationsSchemaMissingNotified: false,
    ministerProjectsSchemaMissingNotified: false
};

const simpleModalState = {
    defaultBodyHtml: "",
    defaultFooterHtml: ""
};

const authState = {
    ready: false,
    user: null,
    teamId: null,
    teamRole: null
};

const SUPABASE_SOFT_DELETE_TABLES = ["entities", "partners", "sectors", "tasks", "assignments", "knowledge_base", "contacts", "notifications"];
const SUPABASE_CONFLICT_TARGETS = {
    entities: "team_id,id",
    partners: "team_id,id",
    sectors: "team_id,key",
    tasks: "team_id,id",
    assignments: "team_id,id",
    knowledge_base: "team_id,id",
    contacts: "team_id,id",
    notifications: "team_id,id"
};
const NOTIFICATION_WINDOW_DAYS = 7;
const NOTIFICATION_EXPIRY_WINDOW_DAYS = 30;

function getCurrentTeamId() {
    return authState.teamId || null;
}

function isAuthenticated() {
    return !!authState.user;
}

function isLocalModeEnabled() {
    return localStorage.getItem("tracker_local_mode") === "true";
}

function clearLocalModeFlags() {
    localStorage.removeItem("tracker_local_mode");
    localStorage.removeItem("tracker_local_admin_preview");
}

function canInviteMembers() {
    return authState.teamRole === "owner" || authState.teamRole === "admin";
}

function isMinisterViewerRole(role) {
    return role === "minister_viewer";
}

function isMinisterViewer() {
    return isMinisterViewerRole(authState.teamRole);
}

function resetLocalTrackerData() {
    store = cloneDefaultDoc();
    ensureStoreShape();
    localStorage.removeItem("tracker_data");
}

function getCategoryStatusMeta(task) {
    const category = task?.category || "Task";
    const status = task?.status || "Now";
    const categoryMap = CATEGORY_STATUS_LABELS[category] || CATEGORY_STATUS_LABELS.Task;
    return categoryMap[status] || CATEGORY_STATUS_LABELS.Task[status] || {
        label: status,
        tone: "pending"
    };
}

function getChecklistProgress(task) {
    const checklist = Array.isArray(task?.checklist) ? task.checklist : [];
    const done = checklist.filter((item) => item && item.done).length;
    const total = checklist.length;
    const percent = total > 0 ? Math.round((done / total) * 100) : 0;
    let level = "none";

    if (total > 0 && percent === 100) level = "complete";
    else if (total > 0 && percent >= 50) level = "steady";
    else if (total > 0) level = "behind";

    return { done, total, percent, level };
}

function getTaskUrgencyMeta(task, todayString = null) {
    if (!task?.dueDate || task?.status === "Done") return null;

    const today = todayString || new Date().toISOString().split("T")[0];
    const due = new Date(`${task.dueDate}T00:00:00`);
    const dayStart = new Date(`${today}T00:00:00`);
    const diffDays = Math.ceil((due - dayStart) / 86400000);

    if (diffDays < 0) {
        return { level: "overdue", label: `متأخر ${Math.abs(diffDays)} يوم` };
    }

    if (diffDays === 0) {
        return { level: "urgent", label: "مستحق اليوم" };
    }

    if (diffDays <= 2) {
        return { level: "urgent", label: `عاجل خلال ${diffDays} يوم` };
    }

    if (diffDays <= 7) {
        return { level: "soon", label: `خلال ${diffDays} أيام` };
    }

    return null;
}

function normalizeExportProfile(profile) {
    return profile === "minister-safe" ? "minister-safe" : "internal";
}

function getExportProfileMeta(profile) {
    const normalized = normalizeExportProfile(profile);
    if (normalized === "minister-safe") {
        return {
            id: "minister-safe",
            label: "وزير (منقح)",
            redacted: true
        };
    }

    return {
        id: "internal",
        label: "داخلي (كامل)",
        redacted: false
    };
}

function getMinisterPublishSyncMeta(task, referenceIso = null) {
    if (!task?.publishedToMinister) return null;

    const rawSyncedAt = task.ministerLastSyncedAt || task.updatedAt || "";
    if (!rawSyncedAt) {
        return {
            stale: true,
            ageDays: null,
            label: "آخر مزامنة غير معروفة"
        };
    }

    const syncedTs = Date.parse(rawSyncedAt);
    if (Number.isNaN(syncedTs)) {
        return {
            stale: true,
            ageDays: null,
            label: "آخر مزامنة غير معروفة"
        };
    }

    let referenceTs = Date.now();
    if (referenceIso) {
        const parsedRef = Date.parse(referenceIso);
        if (!Number.isNaN(parsedRef)) {
            referenceTs = parsedRef;
        }
    }

    const ageDays = Math.max(0, Math.floor((referenceTs - syncedTs) / 86400000));
    const stale = ageDays > MINISTER_STALE_SYNC_DAYS;

    return {
        stale,
        ageDays,
        label: stale ? `آخر مزامنة منذ ${ageDays} يوم` : (ageDays === 0 ? "محدّث اليوم" : `محدّث منذ ${ageDays} يوم`)
    };
}

function setAuthStatusBadge(text, connected = false) {
    const badge = document.getElementById("auth-status-badge");
    if (!badge) return;

    badge.textContent = text;
    badge.classList.toggle("connected", connected);
}

function updateAuthUi() {
    const loginBtn = document.getElementById("auth-login-btn");
    const logoutBtn = document.getElementById("auth-logout-btn");
    const inviteBtn = document.getElementById("auth-invite-btn");
    const inviteMinisterBtn = document.getElementById("auth-invite-minister-btn");

    if (isLocalModeEnabled()) {
        if (loginBtn) loginBtn.classList.remove("hidden");
        if (logoutBtn) logoutBtn.classList.add("hidden");
        if (inviteBtn) inviteBtn.classList.add("hidden");
        if (inviteMinisterBtn) inviteMinisterBtn.classList.add("hidden");
        setAuthStatusBadge("وضع محلي", false);
        return;
    }

    if (!supabaseSyncState.enabled) {
        if (loginBtn) loginBtn.classList.add("hidden");
        if (logoutBtn) logoutBtn.classList.add("hidden");
        if (inviteBtn) inviteBtn.classList.add("hidden");
        if (inviteMinisterBtn) inviteMinisterBtn.classList.add("hidden");
        setAuthStatusBadge("وضع محلي", false);
        return;
    }

    if (!isAuthenticated()) {
        if (loginBtn) loginBtn.classList.remove("hidden");
        if (logoutBtn) logoutBtn.classList.add("hidden");
        if (inviteBtn) inviteBtn.classList.add("hidden");
        if (inviteMinisterBtn) inviteMinisterBtn.classList.add("hidden");
        setAuthStatusBadge("غير مسجل", false);
        return;
    }

    if (loginBtn) loginBtn.classList.add("hidden");
    if (logoutBtn) logoutBtn.classList.remove("hidden");
    if (inviteBtn) inviteBtn.classList.toggle("hidden", !canInviteMembers());
    if (inviteMinisterBtn) inviteMinisterBtn.classList.toggle("hidden", !canInviteMembers());

    const email = authState.user.email || "مستخدم";
    const role = authState.teamRole || "member";
    setAuthStatusBadge(`${email} (${role})`, true);
}

function queueAuditEvent(entityType, entityId, action, payload = {}) {
    if (!isAuthenticated() || !getCurrentTeamId()) return;
    if (!Array.isArray(store.pendingAuditEvents)) store.pendingAuditEvents = [];

    store.pendingAuditEvents.push({
        teamId: getCurrentTeamId(),
        entityType,
        entityId: String(entityId || ""),
        action,
        payload,
        createdAt: new Date().toISOString()
    });
}

function queueSoftDelete(tableName, id) {
    if (!tableName || !id) return;
    if (!store.pendingDeletes || typeof store.pendingDeletes !== "object") {
        store.pendingDeletes = {};
    }

    if (!Array.isArray(store.pendingDeletes[tableName])) {
        store.pendingDeletes[tableName] = [];
    }

    if (!store.pendingDeletes[tableName].includes(id)) {
        store.pendingDeletes[tableName].push(id);
    }
}

function isMissingContactsSchemaError(error) {
    const message = String(error?.message || "").toLowerCase();
    if (!message) return false;

    return (
        (message.includes("public.contacts") && message.includes("does not exist")) ||
        (message.includes("public.contacts") && message.includes("schema cache")) ||
        (message.includes("contact_ids") && message.includes("does not exist"))
    );
}

function reportContactsSchemaGap(error) {
    if (supabaseSyncState.contactsSchemaMissingNotified) return;
    supabaseSyncState.contactsSchemaMissingNotified = true;
    console.warn(
        "Contacts sync is disabled because the Supabase schema is missing contacts fields. Run migration 007_contacts_schema_and_rls.sql.",
        error
    );
}

function isMissingNotificationsSchemaError(error) {
    const message = String(error?.message || "").toLowerCase();
    if (!message) return false;

    return (
        (message.includes("public.notifications") && message.includes("does not exist")) ||
        (message.includes("public.notifications") && message.includes("schema cache")) ||
        (message.includes("column") && message.includes("notifications"))
    );
}

function reportNotificationsSchemaGap(error) {
    if (supabaseSyncState.notificationsSchemaMissingNotified) return;
    supabaseSyncState.notificationsSchemaMissingNotified = true;
    console.warn(
        "Notifications sync is disabled because the Supabase schema is missing notifications fields. Run migration 008_tenant_hardening_notifications.sql.",
        error
    );
}

function isMissingMinisterProjectsSchemaError(error) {
    const message = String(error?.message || "").toLowerCase();
    if (!message) return false;

    return (
        (message.includes("public.minister_projects") && message.includes("does not exist")) ||
        (message.includes("public.minister_projects") && message.includes("schema cache")) ||
        (message.includes("minister_projects") && message.includes("column"))
    );
}

function reportMinisterProjectsSchemaGap(error) {
    if (supabaseSyncState.ministerProjectsSchemaMissingNotified) return;
    supabaseSyncState.ministerProjectsSchemaMissingNotified = true;
    console.warn(
        "Minister publish metadata is unavailable because minister dashboard schema is missing. Run migrations 009/010/011/012.",
        error
    );
}

function getSupabaseConfig() {
    const cfg = window.SUPABASE_CONFIG || {};
    const url = String(cfg.url || "").trim();
    const anonKey = String(cfg.anonKey || "").trim();

    if (!url || !anonKey) return null;
    return { url, anonKey };
}

function initSupabaseClient() {
    if (supabaseSyncState.client) return true;

    if (!window.supabase || typeof window.supabase.createClient !== "function") {
        return false;
    }

    const config = getSupabaseConfig();
    if (!config) return false;

    try {
        supabaseSyncState.client = window.supabase.createClient(config.url, config.anonKey, {
            auth: {
                persistSession: true,
                autoRefreshToken: true,
                detectSessionInUrl: true
            }
        });
        supabaseSyncState.enabled = true;
        return true;
    } catch (error) {
        console.warn("Failed to initialize Supabase client.", error);
        supabaseSyncState.client = null;
        supabaseSyncState.enabled = false;
        return false;
    }
}

async function fetchCurrentTeamRole(teamId) {
    if (!teamId || !supabaseSyncState.client || !authState.user) return null;

    const { data, error } = await supabaseSyncState.client
        .from("team_members")
        .select("role")
        .eq("team_id", teamId)
        .eq("user_id", authState.user.id)
        .limit(1)
        .maybeSingle();

    if (error) {
        console.warn("Failed to fetch team role.", error);
        return null;
    }

    return data?.role || null;
}

async function bootstrapAuthTeam() {
    if (!supabaseSyncState.client || !authState.user) return null;

    const { data, error } = await supabaseSyncState.client.rpc("bootstrap_team", {
        team_name: "Main Team"
    });

    if (error) {
        console.error("Failed to bootstrap team.", error);
        return null;
    }

    authState.teamId = data || null;
    authState.teamRole = await fetchCurrentTeamRole(authState.teamId);
    return authState.teamId;
}

async function handleSignedInSession(session) {
    authState.user = session?.user || null;
    authState.teamId = null;
    authState.teamRole = null;
    supabaseSyncState.hydrated = false;

    if (!authState.user) {
        updateAuthUi();
        return;
    }

    cleanupAuthCallbackUrl();

    await bootstrapAuthTeam();
    updateAuthUi();

    if (!authState.teamId || !authState.teamRole) {
        clearLocalModeFlags();
        resetLocalTrackerData();
        showAuthGate();
        showAuthForm("auth-form-login");
        return;
    }

    if (isMinisterViewer()) {
        clearLocalModeFlags();
        resetLocalTrackerData();
        showAuthGate();
        showAuthForm("auth-form-minister-only");
        return;
    }

    if (authState.teamId) {
        await hydrateStoreFromSupabase();
    }

    // If auth succeeded, show the app
    if (isAuthenticated()) {
        clearLocalModeFlags();
        showApp();
    }
}

async function initializeAuth() {
    if (!initSupabaseClient()) {
        authState.ready = true;
        updateAuthUi();
        return;
    }

    const client = supabaseSyncState.client;
    client.auth.onAuthStateChange(async (_event, session) => {
        await handleSignedInSession(session);
    });

    const { data, error } = await client.auth.getSession();
    if (error) {
        console.error("Failed to fetch auth session.", error);
    }

    await handleSignedInSession(data?.session || null);
    authState.ready = true;
}

function toIsoNow(value) {
    return value || new Date().toISOString();
}

function cacheSimpleModalDefaults() {
    const modal = document.getElementById("simple-modal");
    if (!modal) return;

    const body = modal.querySelector(".modal-body");
    const footer = modal.querySelector(".modal-footer");
    if (!body || !footer) return;

    if (!simpleModalState.defaultBodyHtml) {
        simpleModalState.defaultBodyHtml = body.innerHTML;
    }

    if (!simpleModalState.defaultFooterHtml) {
        simpleModalState.defaultFooterHtml = footer.innerHTML;
    }
}

function resetSimpleModalDefaults() {
    const modal = document.getElementById("simple-modal");
    if (!modal) return;

    const body = modal.querySelector(".modal-body");
    const footer = modal.querySelector(".modal-footer");
    if (!body || !footer) return;

    if (simpleModalState.defaultBodyHtml) {
        body.innerHTML = simpleModalState.defaultBodyHtml;
    }
    if (simpleModalState.defaultFooterHtml) {
        footer.innerHTML = simpleModalState.defaultFooterHtml;
    }
}

function mapEntityToRow(entity) {
    return {
        id: entity.id,
        team_id: getCurrentTeamId(),
        name: entity.name,
        tags: Array.isArray(entity.tags) ? entity.tags : [],
        notes_entries: Array.isArray(entity.notesEntries) ? entity.notesEntries : [],
        deleted_at: null,
        created_at: toIsoNow(entity.createdAt),
        updated_at: toIsoNow(entity.updatedAt)
    };
}

function mapPartnerToRow(partner) {
    return {
        id: partner.id,
        team_id: getCurrentTeamId(),
        name: partner.name,
        tags: Array.isArray(partner.tags) ? partner.tags : [],
        capabilities: Array.isArray(partner.capabilities) ? partner.capabilities : [],
        notes_entries: Array.isArray(partner.notesEntries) ? partner.notesEntries : [],
        qualification_flags: partner.qualificationFlags || { ndaSigned: false, evaluated: false, approved: false },
        deleted_at: null,
        created_at: toIsoNow(partner.createdAt),
        updated_at: toIsoNow(partner.updatedAt)
    };
}

function mapSectorToRow(sector) {
    return {
        key: sector.key,
        team_id: getCurrentTeamId(),
        label: sector.label,
        deleted_at: null,
        created_at: toIsoNow(sector.createdAt),
        updated_at: toIsoNow(sector.updatedAt)
    };
}

function mapTaskToRow(task) {
    return {
        id: task.id,
        team_id: getCurrentTeamId(),
        title: task.title,
        category: task.category || "Task",
        status: task.status || "Now",
        entity_id: task.entityId || null,
        partner_id: task.partnerId || null,
        due_date: task.dueDate || null,
        follow_up: task.followUp || null,
        owner: task.owner || null,
        notes: task.notes || null,
        tags: Array.isArray(task.tags) ? task.tags : [],
        links: task.links || null,
        checklist: Array.isArray(task.checklist) ? task.checklist : [],
        notes_entries: Array.isArray(task.notesEntries) ? task.notesEntries : [],
        expiry_date: task.expiryDate || null,
        linked_task_ids: Array.isArray(task.linkedTaskIds) ? task.linkedTaskIds : [],
        template_type: task.templateType || null,
        contact_ids: Array.isArray(task.contactIds) ? task.contactIds : [],
        deleted_at: null,
        created_at: toIsoNow(task.createdAt),
        updated_at: toIsoNow(task.updatedAt)
    };
}

function mapAssignmentToRow(assignment) {
    return {
        id: assignment.id,
        team_id: getCurrentTeamId(),
        task_id: assignment.taskId,
        partner_id: assignment.partnerId,
        sector_key: assignment.sectorKey || "general",
        role: assignment.role || "primary",
        status: assignment.status || "active",
        deleted_at: null,
        created_at: toIsoNow(assignment.createdAt),
        updated_at: toIsoNow(assignment.updatedAt)
    };
}

function mapContactToRow(contact) {
    return {
        id: contact.id,
        team_id: getCurrentTeamId(),
        name: contact.name || "",
        role: contact.role || "",
        entity_id: contact.entityId || null,
        phone: contact.phone || "",
        email: contact.email || "",
        notes: contact.notes || "",
        tags: Array.isArray(contact.tags) ? contact.tags : [],
        deleted_at: null,
        created_at: toIsoNow(contact.createdAt),
        updated_at: toIsoNow(contact.updatedAt)
    };
}

function mapContactFromRow(row) {
    return {
        id: row.id,
        name: row.name || "",
        role: row.role || "",
        entityId: row.entity_id || "",
        phone: row.phone || "",
        email: row.email || "",
        notes: row.notes || "",
        tags: Array.isArray(row.tags) ? row.tags : [],
        createdAt: row.created_at || "",
        updatedAt: row.updated_at || ""
    };
}

function mapKnowledgeEntryToRow(entry) {
    return {
        id: entry.id,
        team_id: getCurrentTeamId(),
        title: entry.title || "",
        content: entry.content || "",
        tags: Array.isArray(entry.tags) ? entry.tags : [],
        history: Array.isArray(entry.history) ? entry.history : [],
        deleted_at: null,
        created_at: toIsoNow(entry.createdAt),
        updated_at: toIsoNow(entry.updatedAt)
    };
}

function mapNotificationToRow(notification) {
    return {
        id: notification.id,
        team_id: getCurrentTeamId(),
        kind: notification.kind || "system",
        source: notification.source || "system",
        severity: notification.severity || "info",
        status: notification.status || "unread",
        title: notification.title || "",
        message: notification.message || "",
        entity_type: notification.entityType || null,
        entity_id: notification.entityId || null,
        task_id: notification.taskId || null,
        due_at: notification.dueAt || null,
        read_at: notification.readAt || null,
        payload: notification.payload && typeof notification.payload === "object" ? notification.payload : {},
        dedupe_key: notification.dedupeKey || null,
        deleted_at: notification.deletedAt || null,
        created_at: toIsoNow(notification.createdAt),
        updated_at: toIsoNow(notification.updatedAt)
    };
}

function mapEntityFromRow(row) {
    return {
        id: row.id,
        name: row.name,
        tags: Array.isArray(row.tags) ? row.tags : [],
        notesEntries: Array.isArray(row.notes_entries) ? row.notes_entries : [],
        createdAt: row.created_at || "",
        updatedAt: row.updated_at || ""
    };
}

function mapPartnerFromRow(row) {
    return {
        id: row.id,
        name: row.name,
        tags: Array.isArray(row.tags) ? row.tags : [],
        capabilities: Array.isArray(row.capabilities) ? row.capabilities : [],
        notesEntries: Array.isArray(row.notes_entries) ? row.notes_entries : [],
        qualificationFlags: row.qualification_flags || { ndaSigned: false, evaluated: false, approved: false },
        createdAt: row.created_at || "",
        updatedAt: row.updated_at || ""
    };
}

function mapSectorFromRow(row) {
    return {
        key: row.key,
        label: row.label,
        createdAt: row.created_at || "",
        updatedAt: row.updated_at || ""
    };
}

function mapTaskFromRow(row) {
    return {
        id: row.id,
        title: row.title || "",
        category: row.category || "Task",
        status: row.status || "Now",
        entityId: row.entity_id || "",
        partnerId: row.partner_id || "",
        dueDate: row.due_date || "",
        followUp: row.follow_up || "",
        owner: row.owner || "",
        notes: row.notes || "",
        tags: Array.isArray(row.tags) ? row.tags : [],
        links: row.links || "",
        checklist: Array.isArray(row.checklist) ? row.checklist : [],
        notesEntries: Array.isArray(row.notes_entries) ? row.notes_entries : [],
        expiryDate: row.expiry_date || "",
        linkedTaskIds: Array.isArray(row.linked_task_ids) ? row.linked_task_ids : [],
        templateType: row.template_type || "",
        contactIds: Array.isArray(row.contact_ids) ? row.contact_ids : [],
        createdAt: row.created_at || "",
        updatedAt: row.updated_at || ""
    };
}

function mapAssignmentFromRow(row) {
    return {
        id: row.id,
        taskId: row.task_id,
        partnerId: row.partner_id,
        sectorKey: row.sector_key || "general",
        role: row.role || "primary",
        status: row.status || "active",
        createdAt: row.created_at || "",
        updatedAt: row.updated_at || ""
    };
}

function mapKnowledgeEntryFromRow(row) {
    return {
        id: row.id,
        title: row.title || "",
        content: row.content || "",
        tags: Array.isArray(row.tags) ? row.tags : [],
        history: Array.isArray(row.history) ? row.history : [],
        createdAt: row.created_at || "",
        updatedAt: row.updated_at || ""
    };
}

function mapNotificationFromRow(row) {
    return {
        id: row.id,
        kind: row.kind || "system",
        source: row.source || "system",
        severity: row.severity || "info",
        status: row.status || "unread",
        title: row.title || "",
        message: row.message || "",
        entityType: row.entity_type || "",
        entityId: row.entity_id || "",
        taskId: row.task_id || "",
        dueAt: row.due_at || "",
        readAt: row.read_at || "",
        payload: row.payload && typeof row.payload === "object" ? row.payload : {},
        dedupeKey: row.dedupe_key || "",
        deletedAt: row.deleted_at || null,
        createdAt: row.created_at || "",
        updatedAt: row.updated_at || ""
    };
}

async function fetchSupabaseRows(tableName, orderBy) {
    const client = supabaseSyncState.client;
    let query = client.from(tableName).select("*");
    if (SUPABASE_SOFT_DELETE_TABLES.includes(tableName)) {
        query = query.is("deleted_at", null);
    }
    const orderedQuery = orderBy ? query.order(orderBy, { ascending: true }) : query;
    const { data, error } = await orderedQuery;

    if (error) {
        throw new Error(`${tableName}: ${error.message}`);
    }

    return data || [];
}

async function fetchMinisterProjectRows() {
    const client = supabaseSyncState.client;
    const teamId = getCurrentTeamId();
    if (!client || !teamId) return [];

    const { data, error } = await client
        .from("minister_projects")
        .select("source_task_id,publish_state,published_at,updated_at,last_verified_at,deleted_at")
        .eq("team_id", teamId)
        .is("deleted_at", null)
        .order("updated_at", { ascending: false });

    if (error) {
        if (isMissingMinisterProjectsSchemaError(error)) {
            reportMinisterProjectsSchemaGap(error);
            return [];
        }
        throw new Error(`minister_projects: ${error.message}`);
    }

    return data || [];
}

function applyMinisterPublishMetadata(tasks, ministerRows) {
    const latestByTaskId = new Map();
    (Array.isArray(ministerRows) ? ministerRows : []).forEach((row) => {
        if (!row?.source_task_id || latestByTaskId.has(row.source_task_id)) return;
        latestByTaskId.set(row.source_task_id, row);
    });

    return (Array.isArray(tasks) ? tasks : []).map((task) => {
        const publishRow = latestByTaskId.get(task.id);
        if (!publishRow) {
            return {
                ...task,
                publishedToMinister: !!task.publishedToMinister,
                ministerPublishState: task.ministerPublishState || (task.publishedToMinister ? "published" : ""),
                ministerLastSyncedAt: task.publishedToMinister
                    ? (task.ministerLastSyncedAt || "")
                    : ""
            };
        }

        const isPublished = publishRow.publish_state === "published";
        const lastSyncedAt =
            publishRow.last_verified_at ||
            publishRow.updated_at ||
            publishRow.published_at ||
            "";

        return {
            ...task,
            publishedToMinister: isPublished,
            ministerPublishState: publishRow.publish_state || "",
            ministerLastSyncedAt: isPublished ? lastSyncedAt : ""
        };
    });
}

function chunkArray(values, size = 200) {
    const chunks = [];
    for (let i = 0; i < values.length; i += size) {
        chunks.push(values.slice(i, i + size));
    }
    return chunks;
}

async function syncSupabaseTable(tableName, keyColumn, rows) {
    const client = supabaseSyncState.client;
    const cleanRows = rows.filter((row) => row && row[keyColumn]);
    const conflictTarget = SUPABASE_CONFLICT_TARGETS[tableName] || keyColumn;
    const shouldFallbackToLegacyConflict = (error) => {
        const message = String(error?.message || "").toLowerCase();
        return (
            conflictTarget !== keyColumn &&
            (message.includes("no unique or exclusion constraint") ||
                message.includes("there is no unique or exclusion constraint"))
        );
    };

    for (const chunk of chunkArray(cleanRows, 200)) {
        const { error: upsertError } = await client.from(tableName).upsert(chunk, {
            onConflict: conflictTarget
        });
        if (!upsertError) continue;

        if (!shouldFallbackToLegacyConflict(upsertError)) {
            throw new Error(`${tableName} upsert: ${upsertError.message}`);
        }

        console.warn(
            `Falling back to legacy conflict key for ${tableName}. Apply migration 008_tenant_hardening_notifications.sql for tenant-safe conflicts.`
        );
        const { error: fallbackError } = await client.from(tableName).upsert(chunk, {
            onConflict: keyColumn
        });
        if (fallbackError) throw new Error(`${tableName} upsert fallback: ${fallbackError.message}`);
    }
}

async function applySoftDeletes(tableName, keyColumn) {
    const client = supabaseSyncState.client;
    const ids = (store.pendingDeletes && store.pendingDeletes[tableName]) || [];
    if (!Array.isArray(ids) || ids.length === 0) return;

    const nowIso = new Date().toISOString();
    for (const chunk of chunkArray(ids, 200)) {
        let query = client
            .from(tableName)
            .update({ deleted_at: nowIso, updated_at: nowIso })
            .in(keyColumn, chunk);

        if (getCurrentTeamId()) {
            query = query.eq("team_id", getCurrentTeamId());
        }

        const { error } = await query;
        if (error) throw new Error(`${tableName} soft-delete: ${error.message}`);
    }

    store.pendingDeletes[tableName] = [];
}

async function flushAuditEvents() {
    const client = supabaseSyncState.client;
    const events = Array.isArray(store.pendingAuditEvents) ? store.pendingAuditEvents : [];
    if (events.length === 0) return;

    const payload = events
        .filter((event) => event && event.entityType && event.entityId && event.action && event.teamId)
        .map((event) => ({
            team_id: event.teamId,
            entity_type: event.entityType,
            entity_id: event.entityId,
            action: event.action,
            payload: event.payload || {},
            created_at: event.createdAt || new Date().toISOString()
        }));

    if (payload.length === 0) {
        store.pendingAuditEvents = [];
        return;
    }

    const { error } = await client.from("audit_events").insert(payload);
    if (error) throw new Error(`audit_events insert: ${error.message}`);
    store.pendingAuditEvents = [];
}

async function syncStoreToSupabase() {
    if (
        !supabaseSyncState.enabled ||
        !supabaseSyncState.hydrated ||
        supabaseSyncState.hydrating ||
        !isAuthenticated() ||
        !getCurrentTeamId()
    ) {
        return;
    }

    if (supabaseSyncState.syncInFlight) {
        supabaseSyncState.syncQueued = true;
        return;
    }

    supabaseSyncState.syncInFlight = true;

    try {
        await syncSupabaseTable("entities", "id", store.entities.map(mapEntityToRow));
        await syncSupabaseTable("partners", "id", store.partners.map(mapPartnerToRow));
        await syncSupabaseTable("sectors", "key", store.sectors.map(mapSectorToRow));
        await syncSupabaseTable("tasks", "id", store.tasks.map(mapTaskToRow));
        await syncSupabaseTable("assignments", "id", store.assignments.map(mapAssignmentToRow));
        await syncSupabaseTable(
            "knowledge_base",
            "id",
            (store.knowledgeBase || []).map(mapKnowledgeEntryToRow)
        );
        try {
            await syncSupabaseTable(
                "contacts",
                "id",
                (store.contacts || []).map(mapContactToRow)
            );
            await applySoftDeletes("contacts", "id");
        } catch (error) {
            if (isMissingContactsSchemaError(error)) {
                reportContactsSchemaGap(error);
            } else {
                throw error;
            }
        }
        try {
            await syncSupabaseTable(
                "notifications",
                "id",
                (store.notifications || []).map(mapNotificationToRow)
            );
        } catch (error) {
            if (isMissingNotificationsSchemaError(error)) {
                reportNotificationsSchemaGap(error);
            } else {
                throw error;
            }
        }
        await applySoftDeletes("assignments", "id");
        await applySoftDeletes("tasks", "id");
        await applySoftDeletes("knowledge_base", "id");
        await flushAuditEvents();

        localStorage.setItem("tracker_data", JSON.stringify(store));
    } catch (error) {
        console.error("Supabase sync failed.", error);
    } finally {
        supabaseSyncState.syncInFlight = false;
        if (supabaseSyncState.syncQueued) {
            supabaseSyncState.syncQueued = false;
            syncStoreToSupabase();
        }
    }
}

function queueSupabaseSync() {
    if (!supabaseSyncState.enabled || !supabaseSyncState.hydrated || supabaseSyncState.hydrating) {
        return;
    }

    if (supabaseSyncState.syncTimer) {
        clearTimeout(supabaseSyncState.syncTimer);
    }

    supabaseSyncState.syncTimer = setTimeout(() => {
        supabaseSyncState.syncTimer = null;
        syncStoreToSupabase();
    }, SUPABASE_SYNC_DELAY_MS);
}

async function hydrateStoreFromSupabase() {
    if (!initSupabaseClient()) return;
    if (!isAuthenticated() || !getCurrentTeamId()) return;

    supabaseSyncState.hydrating = true;

    try {
        const contactsPromise = fetchSupabaseRows("contacts", "name").catch((error) => {
            if (isMissingContactsSchemaError(error)) {
                reportContactsSchemaGap(error);
                return [];
            }

            throw error;
        });
        const notificationsPromise = fetchSupabaseRows("notifications", "updated_at").catch((error) => {
            if (isMissingNotificationsSchemaError(error)) {
                reportNotificationsSchemaGap(error);
                return [];
            }

            throw error;
        });
        const ministerProjectsPromise = fetchMinisterProjectRows().catch((error) => {
            if (isMissingMinisterProjectsSchemaError(error)) {
                reportMinisterProjectsSchemaGap(error);
                return [];
            }

            console.warn("Could not load minister publish metadata.", error);
            return [];
        });

        const [entitiesRows, partnersRows, sectorsRows, tasksRows, assignmentRows, knowledgeRows, contactsRows, notificationsRows, ministerProjectRows] =
            await Promise.all([
                fetchSupabaseRows("entities", "name"),
                fetchSupabaseRows("partners", "name"),
                fetchSupabaseRows("sectors", "label"),
                fetchSupabaseRows("tasks", "updated_at"),
                fetchSupabaseRows("assignments", "updated_at"),
                fetchSupabaseRows("knowledge_base", "updated_at"),
                contactsPromise,
                notificationsPromise,
                ministerProjectsPromise
            ]);

        const remoteDoc = {
            entities: entitiesRows.map(mapEntityFromRow),
            partners: partnersRows.map(mapPartnerFromRow),
            sectors: sectorsRows.map(mapSectorFromRow),
            tasks: applyMinisterPublishMetadata(
                tasksRows.map(mapTaskFromRow),
                ministerProjectRows
            ),
            assignments: assignmentRows.map(mapAssignmentFromRow),
            knowledgeBase: knowledgeRows.map(mapKnowledgeEntryFromRow),
            contacts: contactsRows.map(mapContactFromRow),
            notifications: notificationsRows.map(mapNotificationFromRow),
            theme: store.theme || "light"
        };

        const remoteHasTasks = remoteDoc.tasks.length > 0;
        const localHasTasks = Array.isArray(store.tasks) && store.tasks.length > 0;
        const localKnowledgeBase = Array.isArray(store.knowledgeBase) ? store.knowledgeBase : [];
        const remoteKnowledgeBase = Array.isArray(remoteDoc.knowledgeBase) ? remoteDoc.knowledgeBase : [];
        const shouldSeedKnowledgeBase = remoteKnowledgeBase.length === 0 && localKnowledgeBase.length > 0;

        if (remoteHasTasks || !localHasTasks) {
            const mergedStore = {
                ...store,
                ...remoteDoc
            };
            if (shouldSeedKnowledgeBase) {
                mergedStore.knowledgeBase = localKnowledgeBase;
            }
            store = mergedStore;
            ensureStoreShape();
            refreshSystemNotifications();
            localStorage.setItem("tracker_data", JSON.stringify(store));
            renderAll();
        } else {
            ensureStoreShape();
            refreshSystemNotifications();
        }

        supabaseSyncState.hydrated = true;

        // Seed empty remote from local tasks only when remote has no tasks yet.
        if ((!remoteHasTasks && localHasTasks) || shouldSeedKnowledgeBase) {
            await syncStoreToSupabase();
        }
    } catch (error) {
        console.error("Failed to hydrate from Supabase.", error);
    } finally {
        supabaseSyncState.hydrating = false;
    }
}

// --- Storage ---
function loadData() {
    const data = localStorage.getItem("tracker_data");
    store = cloneDefaultDoc();

    if (data) {
        try {
            const parsed = JSON.parse(data);
            if (parsed && typeof parsed === "object") {
                store = parsed;
            }
        } catch (error) {
            console.warn("Failed to parse local tracker data, resetting to defaults.", error);
            localStorage.removeItem("tracker_data");
        }
    }

    ensureStoreShape();
    refreshSystemNotifications();

    if (!store.theme) store.theme = "light";
    applyTheme(store.theme);
}

function saveData() {
    ensureStoreShape();
    queueNotificationRefresh();
    localStorage.setItem("tracker_data", JSON.stringify(store));
    renderAll();
    queueSupabaseSync();
}

// Throttle notification refresh — at most once every 5s during rapid saves
let _notifRefreshTimer = null;
function queueNotificationRefresh() {
    if (_notifRefreshTimer) return;
    _notifRefreshTimer = setTimeout(() => {
        _notifRefreshTimer = null;
        refreshSystemNotifications();
        localStorage.setItem("tracker_data", JSON.stringify(store));
        queueSupabaseSync();

        if (currentView === "notifications") {
            renderNotificationsView();
        }

        // Re-render badge counts after delayed refresh
        const unreadCount = getUnreadNotificationsCount();
        const navCount = document.getElementById("notifications-nav-count");
        const bellCount = document.getElementById("notifications-bell-count");
        if (navCount) {
            navCount.textContent = String(unreadCount);
            navCount.classList.toggle("hidden", unreadCount === 0);
        }
        if (bellCount) {
            bellCount.textContent = String(unreadCount);
            bellCount.classList.toggle("hidden", unreadCount === 0);
        }
    }, 5000);
}

// --- UUID Gen ---
function getCurrentTeamSlug() {
    const teamId = getCurrentTeamId();
    if (!teamId) return "local";

    const normalized = String(teamId)
        .toLowerCase()
        .replace(/[^a-z0-9]/g, "");

    return normalized.slice(0, 8) || "team";
}

function randomToken(length = 12) {
    const alphabet = "abcdefghijklmnopqrstuvwxyz0123456789";

    if (window.crypto && typeof window.crypto.getRandomValues === "function") {
        const bytes = new Uint8Array(length);
        window.crypto.getRandomValues(bytes);
        return Array.from(bytes)
            .map((value) => alphabet[value % alphabet.length])
            .join("");
    }

    let token = "";
    for (let i = 0; i < length; i += 1) {
        token += alphabet[Math.floor(Math.random() * alphabet.length)];
    }
    return token;
}

function generateId(prefix = "id") {
    return `${prefix}_${getCurrentTeamSlug()}_${randomToken(10)}`;
}

function generateAssignmentId() {
    return generateId("asg");
}

function buildSectorAliasMap() {
    const map = new Map();

    CANONICAL_SECTORS.forEach((sector) => {
        [sector.key, sector.label, ...(sector.aliases || [])]
            .filter(Boolean)
            .forEach((alias) => {
                map.set(normalizeSearchToken(alias), sector.key);
            });
    });

    return map;
}

function normalizeSearchToken(value) {
    return String(value || "")
        .trim()
        .toLowerCase()
        .replace(/[أإآ]/g, "ا")
        .replace(/ى/g, "ي")
        .replace(/ؤ/g, "و")
        .replace(/ئ/g, "ي")
        .replace(/ة/g, "ه")
        .replace(/[^a-z0-9\u0600-\u06FF\s-]/g, " ")
        .replace(/\s+/g, " ")
        .trim();
}

function slugifyAscii(value) {
    const ascii = String(value || "")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "");

    if (ascii) return ascii;

    let hash = 0;
    const raw = String(value || "");
    for (let i = 0; i < raw.length; i += 1) {
        hash = (hash * 31 + raw.charCodeAt(i)) % 2147483647;
    }

    return `x${hash.toString(36)}`;
}

function getCanonicalSectorLabel(key) {
    return CANONICAL_SECTOR_LABELS.get(key) || key;
}

function normalizeSectorTag(tag) {
    const raw = String(tag || "").trim();
    if (!raw) return null;

    const normalized = normalizeSearchToken(raw);
    const mappedKey = SECTOR_ALIAS_MAP.get(normalized);

    if (mappedKey) {
        return {
            key: mappedKey,
            label: getCanonicalSectorLabel(mappedKey)
        };
    }

    const customKey = `custom_${slugifyAscii(raw)}`;
    return {
        key: customKey,
        label: raw
    };
}

function ensureSectorExists(key, preferredLabel) {
    if (!key) return;

    if (!Array.isArray(store.sectors)) {
        store.sectors = [];
    }

    const exists = store.sectors.find((sector) => sector.key === key);
    if (!exists) {
        const type = SECTOR_TYPE_MAP.get(key) || (key.startsWith("custom_") ? "custom" : "domain");
        store.sectors.push({
            key,
            label: preferredLabel || getCanonicalSectorLabel(key),
            type
        });
    } else if (!exists.label && preferredLabel) {
        exists.label = preferredLabel;
    }
}

// --- Note CRUD Utilities ---
function createNoteEntry(content = "") {
    return {
        id: generateId("note"),
        content: content,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        history: []
    };
}

function updateNoteEntry(notesArray, noteId, newContent) {
    const note = notesArray.find((n) => n.id === noteId);
    if (!note) return;
    if (note.content !== newContent) {
        note.history.push({
            timestamp: new Date().toISOString(),
            previousContent: note.content
        });
    }
    note.content = newContent;
    note.updatedAt = new Date().toISOString();
}

function deleteNoteEntry(notesArray, noteId) {
    const idx = notesArray.findIndex((n) => n.id === noteId);
    if (idx > -1) notesArray.splice(idx, 1);
}

function sanitizeLinkUrl(rawUrl) {
    const url = String(rawUrl || "").trim();
    if (!url) return "#";

    const lowered = url.toLowerCase();
    if (
        lowered.startsWith("http://") ||
        lowered.startsWith("https://") ||
        lowered.startsWith("mailto:") ||
        lowered.startsWith("tel:") ||
        lowered.startsWith("/")
    ) {
        return url;
    }

    return "#";
}

// --- Minimal Markdown Renderer ---
function renderMarkdown(md) {
    if (!md) return "";
    let html = escapeHtml(md);
    html = html.replace(/^### (.+)$/gm, "<h4>$1</h4>");
    html = html.replace(/^## (.+)$/gm, "<h3>$1</h3>");
    html = html.replace(/^# (.+)$/gm, "<h2>$1</h2>");
    html = html.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
    html = html.replace(/\*(.+?)\*/g, "<em>$1</em>");
    html = html.replace(/`([^`]+)`/g, "<code>$1</code>");
    html = html.replace(/^- (.+)$/gm, "<li>$1</li>");
    html = html.replace(/((?:<li>.*<\/li>\n?)+)/g, "<ul>$1</ul>");
    html = html.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_match, label, rawUrl) => {
        const safeUrl = sanitizeLinkUrl(rawUrl);
        return `<a href="${escapeHtml(safeUrl)}" target="_blank" rel="noopener">${label}</a>`;
    });
    html = html.replace(/\n/g, "<br>");
    return html;
}

// --- Template Builder ---
function buildTemplateTask(type) {
    const base = {
        id: "", title: "", category: "Task", status: "Now",
        entityId: currentFilter.entityId || "", partnerId: "",
        dueDate: "", followUp: getDefaultFollowUpDate(), owner: "",
        notes: "", notesEntries: [], tags: [], links: "",
        checklist: [], expiryDate: "", linkedTaskIds: [],
        templateType: type, createdAt: "", updatedAt: ""
    };
    const templates = {
        nda: {
            title: "توقيع اتفاقية NDA مع ",
            category: "Agreement",
            tags: ["legal", "nda"],
            checklist: [
                { text: "إرسال مسودة NDA", done: false },
                { text: "مراجعة قانونية للملاحظات", done: false },
                { text: "مراجعة الطرف الآخر", done: false },
                { text: "التوقيع والختم", done: false },
                { text: "حفظ النسخة في الأرشيف", done: false },
                { text: "تسجيل في سجل الاتفاقيات", done: false }
            ]
        },
        mou: {
            title: "صياغة مذكرة تفاهم (MOU)",
            category: "Agreement",
            tags: ["legal", "mou"],
            checklist: [
                { text: "تحديد نطاق التعاون (Scope)", done: false },
                { text: "اعتماد المسودة داخلياً", done: false },
                { text: "مشاركة المسودة مع الشريك", done: false },
                { text: "مراجعة قانونية", done: false },
                { text: "الإعداد لمراسم التوقيع", done: false },
                { text: "تعميم النسخة النهائية", done: false }
            ]
        },
        offer: {
            title: "تقييم العرض المالي والفني مقدم من ",
            category: "Task",
            tags: ["تقييم", "عرض"],
            checklist: [
                { text: "استلام العرض", done: false },
                { text: "التقييم الفني", done: false },
                { text: "التقييم المالي", done: false },
                { text: "مقارنة العروض", done: false },
                { text: "إعداد التوصية النهائية", done: false }
            ]
        },
        visit: {
            title: "زيارة ميدانية لمقر ",
            category: "Visit",
            tags: ["زيارة"],
            checklist: [
                { text: "تحديد وقت وتاريخ الزيارة", done: false },
                { text: "تجهيز أجندة الزيارة", done: false },
                { text: "إرسال الترحيب/التأكيد", done: false },
                { text: "التصوير والتوثيق", done: false },
                { text: "كتابة تقرير ومخرجات الزيارة", done: false }
            ]
        },
        meeting: {
            title: "اجتماع لمناقشة ",
            category: "Meeting",
            tags: ["اجتماع"],
            checklist: [
                { text: "إرسال الدعوة (Calendar)", done: false },
                { text: "إعداد العرض التقديمي", done: false },
                { text: "كتابة محضر الاجتماع (MoM)", done: false },
                { text: "متابعة المهام الناتجة", done: false }
            ]
        },
        rfp: {
            title: "طلب عرض أسعار (RFP) — ",
            category: "Task",
            tags: ["rfp", "مشتريات"],
            checklist: [
                { text: "إعداد مستند RFP", done: false },
                { text: "تحديد معايير التقييم", done: false },
                { text: "إرسال للشركاء المحتملين", done: false },
                { text: "جمع وتقييم الردود", done: false },
                { text: "إعداد تقرير المقارنة", done: false },
                { text: "اتخاذ قرار الترسية", done: false }
            ]
        },
        sow: {
            title: "نطاق العمل (SOW) — ",
            category: "Agreement",
            tags: ["sow", "عقود"],
            checklist: [
                { text: "تحديد المتطلبات والمخرجات", done: false },
                { text: "تحديد الجدول الزمني", done: false },
                { text: "تحديد الميزانية", done: false },
                { text: "مراجعة داخلية", done: false },
                { text: "اعتماد من الطرفين", done: false }
            ]
        },
        assessment: {
            title: "تقييم فني — ",
            category: "Task",
            tags: ["تقييم", "فني"],
            checklist: [
                { text: "إعداد نموذج التقييم", done: false },
                { text: "تنفيذ التقييم الفني", done: false },
                { text: "توثيق النتائج", done: false },
                { text: "إعداد التوصيات", done: false }
            ]
        },
        handover: {
            title: "تسليم مشروع — ",
            category: "Task",
            tags: ["تسليم"],
            checklist: [
                { text: "إعداد مستند التسليم", done: false },
                { text: "اختبار القبول النهائي", done: false },
                { text: "تدريب الفريق المستلم", done: false },
                { text: "توقيع محضر التسليم", done: false },
                { text: "نقل الوثائق والصلاحيات", done: false }
            ]
        },
        "change-request": {
            title: "طلب تغيير — ",
            category: "Task",
            tags: ["تغيير", "إدارة تغيير"],
            checklist: [
                { text: "وصف التغيير المطلوب", done: false },
                { text: "تحليل الأثر", done: false },
                { text: "اعتماد التغيير", done: false },
                { text: "تنفيذ التغيير", done: false },
                { text: "اختبار ومراجعة", done: false }
            ]
        }
    };
    const tmpl = templates[type] || {};
    return { ...base, ...tmpl };
}

// --- Default Follow-Up ---
function getDefaultFollowUpDate() {
    const d = new Date();
    d.setDate(d.getDate() + ((store.settings && store.settings.defaultFollowUpDays) || 7));
    return d.toISOString().split("T")[0];
}

function ensureStoreShape() {
    if (!Array.isArray(store.entities)) store.entities = [];
    if (!Array.isArray(store.partners)) store.partners = [];
    if (!Array.isArray(store.tasks)) store.tasks = [];
    if (!Array.isArray(store.sectors)) store.sectors = [];
    if (!Array.isArray(store.assignments)) store.assignments = [];
    if (!Array.isArray(store.knowledgeBase)) store.knowledgeBase = [];
    if (!Array.isArray(store.contacts)) store.contacts = [];
    if (!Array.isArray(store.notifications)) store.notifications = [];
    if (!store.pendingDeletes || typeof store.pendingDeletes !== "object") store.pendingDeletes = {};
    if (!Array.isArray(store.pendingAuditEvents)) store.pendingAuditEvents = [];
    if (!store.settings) store.settings = {};
    if (!store.settings.defaultFollowUpDays) store.settings.defaultFollowUpDays = 7;
    if (!store.settings.lastExportTimestamp) store.settings.lastExportTimestamp = null;
    if (!store.settings.exportProfile) store.settings.exportProfile = "internal";

    ["entities", "partners", "sectors", "tasks", "assignments", "knowledge_base", "contacts", "notifications"].forEach((tableName) => {
        if (!Array.isArray(store.pendingDeletes[tableName])) {
            store.pendingDeletes[tableName] = [];
        } else {
            store.pendingDeletes[tableName] = store.pendingDeletes[tableName]
                .filter(Boolean)
                .map((id) => String(id));
        }
    });

    store.pendingAuditEvents = store.pendingAuditEvents
        .filter(Boolean)
        .map((event) => ({
            teamId: event.teamId || getCurrentTeamId() || null,
            entityType: event.entityType || "",
            entityId: String(event.entityId || ""),
            action: event.action || "",
            payload: event.payload && typeof event.payload === "object" ? event.payload : {},
            createdAt: event.createdAt || new Date().toISOString()
        }))
        .filter((event) => event.teamId && event.entityType && event.entityId && event.action);

    store.knowledgeBase = store.knowledgeBase
        .filter(Boolean)
        .map((entry) => ({
            id: entry.id || generateId("kb"),
            title: entry.title || "",
            content: entry.content || "",
            tags: Array.isArray(entry.tags) ? entry.tags : [],
            history: Array.isArray(entry.history) ? entry.history : [],
            createdAt: entry.createdAt || new Date().toISOString(),
            updatedAt: entry.updatedAt || entry.createdAt || new Date().toISOString()
        }));

    store.contacts = store.contacts
        .filter(Boolean)
        .map((c) => ({
            id: c.id || generateId("ctc"),
            name: c.name || "",
            role: c.role || "",
            entityId: c.entityId || "",
            phone: c.phone || "",
            email: c.email || "",
            notes: c.notes || "",
            tags: Array.isArray(c.tags) ? c.tags : [],
            createdAt: c.createdAt || new Date().toISOString(),
            updatedAt: c.updatedAt || new Date().toISOString()
        }));

    store.notifications = store.notifications
        .filter(Boolean)
        .map((notification) => ({
            id: notification.id || generateId("ntf"),
            kind: notification.kind || "system",
            source: notification.source || "system",
            severity: notification.severity || "info",
            status: notification.status || "unread",
            title: notification.title || "",
            message: notification.message || "",
            entityType: notification.entityType || "",
            entityId: notification.entityId || "",
            taskId: notification.taskId || "",
            dueAt: notification.dueAt || "",
            readAt: notification.readAt || "",
            payload: notification.payload && typeof notification.payload === "object" ? notification.payload : {},
            dedupeKey: notification.dedupeKey || "",
            deletedAt: notification.deletedAt || null,
            createdAt: notification.createdAt || new Date().toISOString(),
            updatedAt: notification.updatedAt || notification.createdAt || new Date().toISOString()
        }));

    const sectorMap = new Map();

    CANONICAL_SECTORS.forEach((sector) => {
        sectorMap.set(sector.key, { key: sector.key, label: sector.label });
    });

    store.sectors.forEach((sector) => {
        if (!sector || !sector.key) return;

        sectorMap.set(sector.key, {
            key: sector.key,
            label: sector.label || getCanonicalSectorLabel(sector.key)
        });
    });

    store.sectors = Array.from(sectorMap.values());

    store.entities = store.entities
        .filter(Boolean)
        .map((entity) => ({
            ...entity,
            id: entity.id || generateId("ent"),
            name: entity.name || "جهة بدون اسم",
            notesEntries: Array.isArray(entity.notesEntries) ? entity.notesEntries : []
        }));

    store.partners = store.partners
        .filter(Boolean)
        .map((partner) => ({
            ...partner,
            id: partner.id || generateId("prt"),
            name: partner.name || "شريك بدون اسم",
            tags: Array.isArray(partner.tags) ? partner.tags : [],
            notesEntries: Array.isArray(partner.notesEntries) ? partner.notesEntries : [],
            qualificationFlags: partner.qualificationFlags || { ndaSigned: false, evaluated: false, approved: false }
        }));

    store.tasks = store.tasks
        .filter(Boolean)
        .map((task) => {
            // Migrate legacy notes string to notesEntries
            let notesEntries = Array.isArray(task.notesEntries) ? task.notesEntries : [];
            if (notesEntries.length === 0 && task.notes && typeof task.notes === "string" && task.notes.trim()) {
                notesEntries = [createNoteEntry(task.notes.trim())];
            }
            return {
                ...task,
                id: task.id || generateId("tsk"),
                tags: Array.isArray(task.tags) ? task.tags : [],
                checklist: Array.isArray(task.checklist) ? task.checklist : [],
                notesEntries,
                expiryDate: task.expiryDate || "",
                linkedTaskIds: Array.isArray(task.linkedTaskIds) ? task.linkedTaskIds : [],
                templateType: task.templateType || "",
                contactIds: Array.isArray(task.contactIds) ? task.contactIds : []
            };
        });

    const validTaskIds = new Set(store.tasks.map((task) => task.id));
    const validPartnerIds = new Set(store.partners.map((partner) => partner.id));

    store.assignments = store.assignments
        .filter(
            (assignment) =>
                assignment &&
                assignment.taskId &&
                assignment.partnerId &&
                validTaskIds.has(assignment.taskId) &&
                validPartnerIds.has(assignment.partnerId)
        )
        .map((assignment) => {
            const normalizedSector = normalizeSectorTag(
                assignment.sectorKey || assignment.sector || "general"
            ) || { key: "general", label: getCanonicalSectorLabel("general") };

            ensureSectorExists(normalizedSector.key, normalizedSector.label);

            return {
                id: assignment.id || generateAssignmentId(),
                taskId: assignment.taskId,
                partnerId: assignment.partnerId,
                sectorKey: normalizedSector.key,
                role: assignment.role || "primary",
                status: assignment.status || "active",
                createdAt: assignment.createdAt || new Date().toISOString(),
                updatedAt: assignment.updatedAt || new Date().toISOString()
            };
        });

    migrateLegacyAssignments();
}

function getSectorLabel(key) {
    const fromStore = store.sectors.find((sector) => sector.key === key);
    if (fromStore) return fromStore.label;
    return getCanonicalSectorLabel(key);
}

function getSectorKeysFromTags(tags, options = {}) {
    const includeGeneral = options.includeGeneral !== false;
    const register = options.register !== false;
    const keys = new Set();

    (Array.isArray(tags) ? tags : []).forEach((tag) => {
        const normalized = normalizeSectorTag(tag);
        if (!normalized) return;

        if (register) {
            ensureSectorExists(normalized.key, normalized.label);
        }

        keys.add(normalized.key);
    });

    if (keys.size === 0 && includeGeneral) {
        keys.add("general");
        if (register) ensureSectorExists("general", getCanonicalSectorLabel("general"));
    }

    return Array.from(keys);
}

function getAssignmentsForTask(taskId, sectorKey = null, options = {}) {
    const activeOnly = options.activeOnly !== false;

    return store.assignments
        .filter((assignment) => {
            if (assignment.taskId !== taskId) return false;
            if (activeOnly && assignment.status === "inactive") return false;
            if (sectorKey && assignment.sectorKey !== sectorKey) return false;
            return true;
        })
        .sort((a, b) => {
            if (a.role === b.role) return 0;
            if (a.role === "primary") return -1;
            if (b.role === "primary") return 1;
            return 0;
        });
}

function taskHasPartner(task, partnerId) {
    if (!task || !partnerId) return false;
    if (task.partnerId === partnerId) return true;

    return getAssignmentsForTask(task.id).some((assignment) => assignment.partnerId === partnerId);
}

function getTaskSectorKeys(task) {
    if (!task) return ["general"];

    const keys = new Set(getSectorKeysFromTags(task.tags, { includeGeneral: true, register: true }));

    getAssignmentsForTask(task.id).forEach((assignment) => {
        if (assignment.sectorKey) {
            keys.add(assignment.sectorKey);
            ensureSectorExists(assignment.sectorKey, getSectorLabel(assignment.sectorKey));
        }
    });

    if (keys.size === 0) keys.add("general");
    return Array.from(keys);
}

function getPartnerSectorKeys(partner) {
    if (!partner) return [];

    const keys = new Set();

    getSectorKeysFromTags(partner.tags, { includeGeneral: false, register: true }).forEach((key) => {
        keys.add(key);
    });

    if (Array.isArray(partner.capabilities)) {
        getSectorKeysFromTags(partner.capabilities, { includeGeneral: false, register: true }).forEach((key) => {
            keys.add(key);
        });
    }

    return Array.from(keys);
}

function taskHasSector(task, sectorKey) {
    if (!task || !sectorKey) return false;
    return getTaskSectorKeys(task).includes(sectorKey);
}

function getPartnerName(partnerId) {
    return store.partners.find((partner) => partner.id === partnerId)?.name || "-";
}

function getEntityName(entityId) {
    return store.entities.find((entity) => entity.id === entityId)?.name || "-";
}

function getTaskPartnerIds(task) {
    const ids = new Set();

    if (task.partnerId) ids.add(task.partnerId);

    getAssignmentsForTask(task.id).forEach((assignment) => {
        ids.add(assignment.partnerId);
    });

    return Array.from(ids);
}

function getTaskPartnerNames(task) {
    return getTaskPartnerIds(task)
        .map((id) => getPartnerName(id))
        .filter((name) => name && name !== "-");
}

function isItemUpdatedSince(item, sinceIso) {
    if (!sinceIso) return true;

    const rawTs = item?.updatedAt || item?.createdAt || null;
    if (!rawTs) return false;

    const itemTs = Date.parse(rawTs);
    const sinceTs = Date.parse(sinceIso);

    if (!Number.isNaN(itemTs) && !Number.isNaN(sinceTs)) {
        return itemTs > sinceTs;
    }

    return String(rawTs) > String(sinceIso);
}

function toYamlString(value) {
    const normalized = String(value ?? "")
        .replace(/\r?\n/g, " ")
        .replace(/'/g, "''");
    return `'${normalized}'`;
}

function getScopedExportData(scope, entityId = "") {
    const lastExport = store.settings?.lastExportTimestamp || null;
    let tasks = [...store.tasks];
    let entities = [...store.entities];
    let contacts = [...(store.contacts || [])];
    let knowledgeBase = [...(store.knowledgeBase || [])];
    let includeKB = true;

    if (scope === "entity") {
        if (!entityId) {
            return {
                tasks: [],
                entities: [],
                contacts: [],
                partners: [],
                knowledgeBase: [],
                includeKB: false,
                lastExport
            };
        }

        entities = entities.filter((entity) => entity.id === entityId);
        tasks = tasks.filter((task) => task.entityId === entityId);
        contacts = contacts.filter((contact) => contact.entityId === entityId);
        knowledgeBase = [];
        includeKB = false;
    } else if (scope === "active") {
        tasks = tasks.filter((task) => task.status !== "Done" && task.status !== "On Hold");
        const activeEntityIds = new Set(tasks.map((task) => task.entityId).filter(Boolean));
        entities = entities.filter((entity) => activeEntityIds.has(entity.id));
        contacts = contacts.filter((contact) => activeEntityIds.has(contact.entityId));
    } else if (scope === "diff" && lastExport) {
        const changedTasks = tasks.filter((task) => isItemUpdatedSince(task, lastExport));
        const changedEntities = entities.filter((entity) => isItemUpdatedSince(entity, lastExport));
        const changedContacts = contacts.filter((contact) => isItemUpdatedSince(contact, lastExport));

        const changedEntityIds = new Set();
        changedTasks.forEach((task) => {
            if (task.entityId) changedEntityIds.add(task.entityId);
        });
        changedEntities.forEach((entity) => {
            if (entity.id) changedEntityIds.add(entity.id);
        });
        changedContacts.forEach((contact) => {
            if (contact.entityId) changedEntityIds.add(contact.entityId);
        });

        const changedTaskContactIds = new Set();
        changedTasks.forEach((task) => {
            (Array.isArray(task.contactIds) ? task.contactIds : []).forEach((contactId) => {
                changedTaskContactIds.add(contactId);
            });
        });

        tasks = changedTasks;
        entities = entities.filter((entity) => changedEntityIds.has(entity.id));
        contacts = contacts.filter(
            (contact) =>
                isItemUpdatedSince(contact, lastExport) ||
                changedEntityIds.has(contact.entityId) ||
                changedTaskContactIds.has(contact.id)
        );
        knowledgeBase = knowledgeBase.filter((entry) => isItemUpdatedSince(entry, lastExport));
    }

    const partnerIds = new Set();
    tasks.forEach((task) => {
        getTaskPartnerIds(task).forEach((partnerId) => partnerIds.add(partnerId));
    });

    if (scope === "diff" && lastExport) {
        store.partners
            .filter((partner) => isItemUpdatedSince(partner, lastExport))
            .forEach((partner) => partnerIds.add(partner.id));
    }

    const partners = store.partners.filter((partner) => partnerIds.has(partner.id));

    return { tasks, entities, contacts, partners, knowledgeBase, includeKB, lastExport };
}

function getProfiledExportData(scope, entityId = "", profile = "internal") {
    const scoped = getScopedExportData(scope, entityId);
    const profileMeta = getExportProfileMeta(profile);

    if (!profileMeta.redacted) {
        return {
            ...scoped,
            profile: profileMeta.id,
            redacted: false
        };
    }

    const ministerTasks = scoped.tasks.filter((task) => task.publishedToMinister);
    const entityIds = new Set(ministerTasks.map((task) => task.entityId).filter(Boolean));
    const entities = scoped.entities.filter((entity) => {
        if (scope === "entity" && entityId) return entity.id === entityId;
        return entityIds.has(entity.id);
    });

    const partnerIds = new Set();
    ministerTasks.forEach((task) => {
        getTaskPartnerIds(task).forEach((partnerId) => partnerIds.add(partnerId));
    });

    return {
        ...scoped,
        tasks: ministerTasks,
        entities,
        partners: scoped.partners.filter((partner) => partnerIds.has(partner.id)),
        contacts: [],
        knowledgeBase: [],
        includeKB: false,
        profile: profileMeta.id,
        redacted: true
    };
}

function getUnreadNotificationsCount() {
    return (store.notifications || []).filter(
        (notification) => notification && notification.status === "unread" && !notification.deletedAt
    ).length;
}

function toDateOnlyString(value) {
    if (!value) return "";
    if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return value;

    const parsed = new Date(value);
    if (Number.isNaN(parsed.getTime())) return "";
    return parsed.toISOString().split("T")[0];
}

function buildTaskSystemNotification(task, kind, dateString, todayString) {
    const normalizedDate = toDateOnlyString(dateString);
    if (!normalizedDate) return null;

    const targetTs = Date.parse(normalizedDate);
    const todayTs = Date.parse(todayString);
    if (Number.isNaN(targetTs) || Number.isNaN(todayTs)) return null;

    const diffDays = Math.floor((targetTs - todayTs) / 86400000);
    const entityName = getEntityName(task.entityId);
    const titleTask = task.title || "بدون عنوان";
    const dueAt = `${normalizedDate}T09:00:00.000Z`;
    let title = "";
    let message = "";
    let severity = "info";

    if (kind === "task_due") {
        title = diffDays < 0 ? `مهمة متأخرة: ${titleTask}` : `استحقاق مهمة: ${titleTask}`;
        if (diffDays < 0) {
            const abs = Math.abs(diffDays);
            message = `المهمة متأخرة منذ ${abs} يوم (${entityName}).`;
            severity = "critical";
        } else if (diffDays === 0) {
            message = `المهمة مستحقة اليوم (${entityName}).`;
            severity = "warning";
        } else {
            message = `المهمة مستحقة خلال ${diffDays} يوم (${entityName}).`;
            severity = diffDays <= 1 ? "warning" : "info";
        }
    } else if (kind === "task_follow_up") {
        title = `متابعة مطلوبة: ${titleTask}`;
        if (diffDays < 0) {
            const abs = Math.abs(diffDays);
            message = `المتابعة متأخرة منذ ${abs} يوم (${entityName}).`;
            severity = "critical";
        } else if (diffDays === 0) {
            message = `المتابعة مطلوبة اليوم (${entityName}).`;
            severity = "warning";
        } else {
            message = `موعد المتابعة خلال ${diffDays} يوم (${entityName}).`;
            severity = diffDays <= 1 ? "warning" : "info";
        }
    } else if (kind === "agreement_expiry") {
        title = diffDays < 0 ? `اتفاقية منتهية: ${titleTask}` : `اتفاقية تنتهي قريباً: ${titleTask}`;
        if (diffDays < 0) {
            const abs = Math.abs(diffDays);
            message = `انتهت الاتفاقية منذ ${abs} يوم (${entityName}).`;
            severity = "critical";
        } else if (diffDays === 0) {
            message = `تنتهي الاتفاقية اليوم (${entityName}).`;
            severity = "critical";
        } else {
            message = `تنتهي الاتفاقية خلال ${diffDays} يوم (${entityName}).`;
            severity = diffDays <= 7 ? "warning" : "info";
        }
    } else {
        return null;
    }

    return {
        id: generateId("ntf"),
        kind,
        source: "system",
        severity,
        status: "unread",
        title,
        message,
        entityType: "task",
        entityId: task.entityId || "",
        taskId: task.id,
        dueAt,
        readAt: null,
        dedupeKey: `${kind}:${task.id}:${normalizedDate}`,
        payload: {
            taskTitle: titleTask,
            taskStatus: task.status || "",
            dueDate: normalizedDate
        },
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
    };
}

function buildSystemNotificationsFromTasks() {
    const todayString = new Date().toISOString().split("T")[0];
    const maxDueString = new Date(Date.now() + NOTIFICATION_WINDOW_DAYS * 86400000).toISOString().split("T")[0];
    const maxExpiryString = new Date(Date.now() + NOTIFICATION_EXPIRY_WINDOW_DAYS * 86400000)
        .toISOString()
        .split("T")[0];
    const notifications = [];

    (store.tasks || []).forEach((task) => {
        if (!task || task.status === "Done" || task.status === "On Hold") return;

        if (task.dueDate && task.dueDate <= maxDueString) {
            const notification = buildTaskSystemNotification(task, "task_due", task.dueDate, todayString);
            if (notification) notifications.push(notification);
        }

        if (task.followUp && task.followUp <= maxDueString) {
            const notification = buildTaskSystemNotification(task, "task_follow_up", task.followUp, todayString);
            if (notification) notifications.push(notification);
        }

        if (task.category === "Agreement" && task.expiryDate && task.expiryDate <= maxExpiryString) {
            const notification = buildTaskSystemNotification(
                task,
                "agreement_expiry",
                task.expiryDate,
                todayString
            );
            if (notification) notifications.push(notification);
        }
    });

    return notifications;
}

function refreshSystemNotifications() {
    if (!Array.isArray(store.notifications)) {
        store.notifications = [];
    }

    const existing = store.notifications.filter(Boolean);
    const generated = buildSystemNotificationsFromTasks();
    const generatedByKey = new Map(generated.map((notification) => [notification.dedupeKey, notification]));
    const usedKeys = new Set();
    const next = [];
    const nowIso = new Date().toISOString();

    existing.forEach((notification) => {
        if (!notification || notification.deletedAt) return;

        if (notification.source !== "system") {
            next.push(notification);
            return;
        }

        const generatedNotification = generatedByKey.get(notification.dedupeKey);
        if (!generatedNotification) {
            return;
        }

        usedKeys.add(notification.dedupeKey);
        const merged = {
            ...generatedNotification,
            ...notification,
            id: notification.id || generatedNotification.id,
            status: notification.status || "unread",
            readAt: notification.readAt || null,
            createdAt: notification.createdAt || generatedNotification.createdAt || nowIso,
            updatedAt: notification.updatedAt || nowIso
        };

        const changed =
            merged.title !== notification.title ||
            merged.message !== notification.message ||
            merged.severity !== notification.severity ||
            merged.dueAt !== notification.dueAt;

        if (changed) {
            merged.updatedAt = nowIso;
        }

        next.push(merged);
    });

    generated.forEach((notification) => {
        if (usedKeys.has(notification.dedupeKey)) return;
        next.push(notification);
    });

    const severityRank = { critical: 0, warning: 1, info: 2 };
    next.sort((a, b) => {
        const aUnread = a.status === "unread" ? 0 : 1;
        const bUnread = b.status === "unread" ? 0 : 1;
        if (aUnread !== bUnread) return aUnread - bUnread;

        const aSeverity = severityRank[a.severity] ?? 99;
        const bSeverity = severityRank[b.severity] ?? 99;
        if (aSeverity !== bSeverity) return aSeverity - bSeverity;

        const aDue = Date.parse(a.dueAt || a.createdAt || 0);
        const bDue = Date.parse(b.dueAt || b.createdAt || 0);
        if (!Number.isNaN(aDue) && !Number.isNaN(bDue) && aDue !== bDue) return aDue - bDue;

        return Date.parse(b.updatedAt || b.createdAt || 0) - Date.parse(a.updatedAt || a.createdAt || 0);
    });

    store.notifications = next.slice(0, 500);
}

function getCapablePartnersForSector(sectorKey) {
    const capable = store.partners.filter((partner) => {
        const sectors = getPartnerSectorKeys(partner);
        return sectors.includes(sectorKey);
    });

    if (capable.length > 0) return capable;

    // Fallback: if no one advertises this capability, show all partners so the gap can still be assigned.
    return [...store.partners];
}

function createAssignment(taskId, sectorKey, partnerId, role = "primary") {
    return {
        id: generateAssignmentId(),
        taskId,
        partnerId,
        sectorKey,
        role,
        status: "active",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
    };
}

function upsertPrimaryAssignment(taskId, sectorKey, partnerId) {
    const existingPrimary = store.assignments.find(
        (assignment) =>
            assignment.taskId === taskId &&
            assignment.sectorKey === sectorKey &&
            assignment.role === "primary" &&
            assignment.status !== "inactive"
    );

    if (existingPrimary) {
        existingPrimary.partnerId = partnerId;
        existingPrimary.updatedAt = new Date().toISOString();
        return existingPrimary;
    }

    const newAssignment = createAssignment(taskId, sectorKey, partnerId, "primary");
    store.assignments.push(newAssignment);
    return newAssignment;
}

function syncTaskPrimaryPartnerField(taskId) {
    const task = store.tasks.find((item) => item.id === taskId);
    if (!task) return;

    const primary = getAssignmentsForTask(taskId).find((assignment) => assignment.role === "primary");
    task.partnerId = primary ? primary.partnerId : "";
    task.updatedAt = new Date().toISOString();
}

function migrateLegacyAssignments() {
    store.tasks.forEach((task) => {
        if (!task.partnerId) return;

        const sectorKeys = getSectorKeysFromTags(task.tags, { includeGeneral: true, register: true });

        sectorKeys.forEach((sectorKey) => {
            const exists = store.assignments.find(
                (assignment) =>
                    assignment.taskId === task.id &&
                    assignment.sectorKey === sectorKey &&
                    assignment.role === "primary" &&
                    assignment.status !== "inactive"
            );

            if (!exists) {
                store.assignments.push(createAssignment(task.id, sectorKey, task.partnerId, "primary"));
            }
        });
    });

    // Keep legacy task.partnerId aligned with primary assignment after migration.
    store.tasks.forEach((task) => syncTaskPrimaryPartnerField(task.id));
}

function setActiveViewButton(viewId) {
    document.querySelectorAll("[data-view]").forEach((button) => {
        button.classList.toggle("active", button.getAttribute("data-view") === viewId);
    });
}

function escapeHtml(value) {
    return String(value || "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

function applyTheme(theme) {
    const safeTheme = theme === "dark" ? "dark" : "light";
    store.theme = safeTheme;
    document.documentElement.setAttribute("data-theme", safeTheme);
    updateThemeToggleUi();
}

function updateThemeToggleUi() {
    const button = document.getElementById("theme-toggle-btn");
    const icon = document.getElementById("theme-toggle-icon");
    const label = document.getElementById("theme-toggle-label");
    const isDark = store.theme === "dark";

    if (icon) {
        icon.className = `ph ${isDark ? "ph-moon-stars" : "ph-sun-dim"}`;
    }
    if (label) {
        label.textContent = isDark ? "ليل" : "نهار";
    }
    if (button) {
        button.title = isDark ? "ليل" : "نهار";
    }
}

function hasAuthCallbackInUrl() {
    const hash = window.location.hash || "";
    const search = window.location.search || "";
    return (
        hash.includes("access_token=") ||
        hash.includes("refresh_token=") ||
        search.includes("code=") ||
        search.includes("token_hash=")
    );
}

function cleanupAuthCallbackUrl() {
    try {
        const url = new URL(window.location.href);
        let changed = false;

        if (url.hash && (url.hash.includes("access_token=") || url.hash.includes("refresh_token="))) {
            url.hash = "";
            changed = true;
        }

        [
            "code",
            "token_hash",
            "type",
            "access_token",
            "refresh_token",
            "expires_at",
            "expires_in",
            "token_type",
            "sb"
        ].forEach((key) => {
            if (url.searchParams.has(key)) {
                url.searchParams.delete(key);
                changed = true;
            }
        });

        if (changed) {
            const cleanUrl = `${url.pathname}${url.search}${url.hash}`;
            window.history.replaceState({}, document.title, cleanUrl);
        }
    } catch (error) {
        console.warn("Failed to clean auth callback URL.", error);
    }
}

// --- Setup ---
document.addEventListener("DOMContentLoaded", async () => {
    cacheSimpleModalDefaults();
    loadData();
    setupEventListeners();

    const localMode = localStorage.getItem("tracker_local_mode");
    const hasAuthCallback = hasAuthCallbackInUrl();

    if (localMode === "true" && !hasAuthCallback) {
        showApp();
        updateAuthUi();
    } else {
        if (localMode === "true" && hasAuthCallback) {
            // Do not let local mode block Supabase magic-link callback processing.
            clearLocalModeFlags();
        }
        showAuthForm("auth-form-loading");
        await initializeAuth();
        if (isAuthenticated()) {
            if (isMinisterViewer()) {
                showAuthGate();
                showAuthForm("auth-form-minister-only");
            } else {
                showApp();
            }
        } else {
            const config = getSupabaseConfig();
            if (!config) {
                showApp();
            } else {
                showAuthForm("auth-form-login");
            }
        }
    }
});

function showApp() {
    document.getElementById("auth-gate").classList.add("hidden");
    document.getElementById("app-container").classList.remove("hidden");
    renderAll();
}

function showAuthGate() {
    document.getElementById("auth-gate").classList.remove("hidden");
    document.getElementById("app-container").classList.add("hidden");
}

function showAuthForm(formId) {
    document.querySelectorAll("#auth-gate-body .auth-form").forEach((f) => f.classList.add("hidden"));
    const target = document.getElementById(formId);
    if (target) target.classList.remove("hidden");
}

function setupEventListeners() {
    // Layout toggles
    document.querySelectorAll("[data-layout]").forEach((button) => {
        button.addEventListener("click", (event) => {
            document.querySelectorAll("[data-layout]").forEach((item) => item.classList.remove("active"));
            event.currentTarget.classList.add("active");
            currentLayout = event.currentTarget.getAttribute("data-layout");
            renderAll();
        });
    });

    // View toggles (Sidebar)
    document.querySelectorAll("[data-view]").forEach((button) => {
        button.addEventListener("click", (event) => {
            document.querySelectorAll("[data-view]").forEach((item) => item.classList.remove("active"));
            event.currentTarget.classList.add("active");
            currentView = event.currentTarget.getAttribute("data-view");
            clearFilter();
            renderAll();
        });
    });

    // Matrix mode toggles
    document.querySelectorAll("[data-matrix-mode]").forEach((button) => {
        button.addEventListener("click", (event) => {
            document.querySelectorAll("[data-matrix-mode]").forEach((item) => item.classList.remove("active"));
            event.currentTarget.classList.add("active");
            currentMatrixMode = event.currentTarget.getAttribute("data-matrix-mode");
            renderViews();
        });
    });

    // Modals Close
    document.querySelectorAll(".close-modal").forEach((button) => {
        button.addEventListener("click", () => {
            document.getElementById("task-modal").classList.remove("active");
        });
    });
    document.querySelectorAll(".close-simple-modal").forEach((button) => {
        button.addEventListener("click", () => {
            document.getElementById("simple-modal").classList.remove("active");
        });
    });
    document.addEventListener("click", (event) => {
        const closeBtn = event.target.closest(".close-simple-modal");
        if (!closeBtn) return;

        const simpleModal = document.getElementById("simple-modal");
        if (simpleModal) {
            simpleModal.classList.remove("active");
            resetSimpleModalDefaults();
        }
    });

    // Click outside modal/drawer to close
    document.querySelectorAll(".modal-overlay").forEach((overlay) => {
        overlay.addEventListener("mousedown", (e) => {
            // Only close if clicking the overlay background itself, not its children
            if (e.target === overlay) {
                overlay.classList.remove("active");
                resetSimpleModalDefaults();
            }
        });
    });

    // Auth email enter key
    const authEmail = document.getElementById("auth-email");
    if (authEmail) {
        authEmail.addEventListener("keydown", (e) => {
            if (e.key === "Enter") { e.preventDefault(); app.submitLogin(); }
        });
    }
    const authPassword = document.getElementById("auth-password");
    if (authPassword) {
        authPassword.addEventListener("keydown", (e) => {
            if (e.key === "Enter") { e.preventDefault(); app.submitLogin(); }
        });
    }

    // Global Search
    document.getElementById("global-search").addEventListener("input", () => {
        renderViews();
    });

    // Keyboard Shortcuts
    document.addEventListener("keydown", (e) => {
        // Cmd/Ctrl+K — command palette (works from anywhere)
        if ((e.metaKey || e.ctrlKey) && e.key === "k") {
            e.preventDefault();
            app.toggleCommandPalette();
            return;
        }

        // Escape — close things
        if (e.key === "Escape") {
            const cmdPalette = document.getElementById("cmd-palette");
            if (cmdPalette.classList.contains("active")) {
                cmdPalette.classList.remove("active");
                return;
            }
            document.getElementById("task-modal").classList.remove("active");
            document.getElementById("simple-modal").classList.remove("active");
            document.getElementById("shortcuts-modal").classList.remove("active");
            document.getElementById("export-modal").classList.remove("active");
            document.getElementById("global-search").blur();
            return;
        }

        const tag = (e.target.tagName || "").toLowerCase();
        const isInput = tag === "input" || tag === "textarea" || tag === "select" || e.target.isContentEditable;
        if (isInput) return;

        if (e.key === "n" || e.key === "N") {
            e.preventDefault();
            app.openTaskModal();
        } else if (e.key === "s" || e.key === "S" || e.key === "/") {
            e.preventDefault();
            document.getElementById("global-search").focus();
        } else if (e.key === "?") {
            e.preventDefault();
            document.getElementById("shortcuts-modal").classList.add("active");
        }
    });

    // Command Palette input
    const cmdInput = document.getElementById("cmd-input");
    if (cmdInput) {
        cmdInput.addEventListener("input", () => app.renderCommandResults());
        cmdInput.addEventListener("keydown", (e) => {
            if (e.key === "ArrowDown" || e.key === "ArrowUp") {
                e.preventDefault();
                app.navigateCommandResults(e.key === "ArrowDown" ? 1 : -1);
            } else if (e.key === "Enter") {
                e.preventDefault();
                app.executeCommandResult();
            }
        });
    }
    // Click outside command palette
    const cmdOverlay = document.getElementById("cmd-palette");
    if (cmdOverlay) {
        cmdOverlay.addEventListener("mousedown", (e) => {
            if (e.target === cmdOverlay) cmdOverlay.classList.remove("active");
        });
    }
}

// --- Render Logic ---
function renderAll() {
    renderSidebar();
    renderViews();
    populateSelects();
    renderActiveFilters();
}

function getSidebarViewCounts() {
    const today = new Date().toISOString().split("T")[0];
    const nextWeek = new Date();
    nextWeek.setDate(nextWeek.getDate() + 7);
    const nextWeekString = nextWeek.toISOString().split("T")[0];

    return {
        "all-tasks": store.tasks.length,
        portfolio: store.tasks.filter((task) => task.category === "Project").length,
        agreements: store.tasks.filter((task) => task.category === "Agreement").length,
        "due-week": store.tasks.filter(
            (task) => task.dueDate && task.dueDate >= today && task.dueDate <= nextWeekString
        ).length,
        "follow-up": store.tasks.filter(
            (task) => task.followUp && task.followUp <= today && task.status !== "Done"
        ).length
    };
}

function renderSidebar() {
    const entitiesList = document.getElementById("entities-list");
    entitiesList.innerHTML = store.entities
        .map((entity) => {
            const count = store.tasks.filter((t) => t.entityId === entity.id).length;
            return `
        <li class="${currentFilter.entityId === entity.id ? "active-filter" : ""}">
            <span onclick="app.setFilter('entity', '${entity.id}')" style="flex:1;cursor:pointer">${escapeHtml(entity.name)}</span>
            <div class="nav-item-actions">
                <span class="sidebar-count">${count}</span>
                <button class="icon-btn xs dossier-btn" onclick="event.stopPropagation(); app.openEntityModal('${entity.id}')" title="تعديل الجهة"><i class="ph ph-pencil-simple"></i></button>
                <button class="icon-btn xs dossier-btn" onclick="event.stopPropagation(); app.viewEntityDossier('${entity.id}')" title="ملف الجهة"><i class="ph ph-identification-card"></i></button>
            </div>
        </li>
    `;
        })
        .join("");

    const partnersList = document.getElementById("partners-list");
    partnersList.innerHTML = store.partners
        .map((partner) => {
            const count = store.tasks.filter((t) => taskHasPartner(t, partner.id)).length;
            return `
        <li class="${currentFilter.partnerId === partner.id ? "active-filter" : ""}">
            <span onclick="app.setFilter('partner', '${partner.id}')" style="flex:1;cursor:pointer">${escapeHtml(partner.name)}</span>
            <div class="nav-item-actions">
                <span class="sidebar-count">${count}</span>
                <button class="icon-btn xs dossier-btn" onclick="event.stopPropagation(); app.openPartnerModal('${partner.id}')" title="تعديل الشريك"><i class="ph ph-pencil-simple"></i></button>
            </div>
        </li>
    `;
        })
        .join("");

    const viewCounts = getSidebarViewCounts();
    document.querySelectorAll(".nav-item[data-view]").forEach((button) => {
        const view = button.getAttribute("data-view");
        if (!view || view === "notifications") return;

        const count = viewCounts[view];
        let badge = button.querySelector(".nav-badge.view-count");
        if (typeof count !== "number") {
            if (badge) badge.remove();
            return;
        }

        if (!badge) {
            badge = document.createElement("span");
            badge.className = "nav-badge view-count";
            button.appendChild(badge);
        }

        badge.textContent = String(count);
        badge.classList.toggle("hidden", count === 0);
    });

    const unreadCount = getUnreadNotificationsCount();
    const navCount = document.getElementById("notifications-nav-count");
    const bellCount = document.getElementById("notifications-bell-count");

    if (navCount) {
        navCount.textContent = String(unreadCount);
        navCount.classList.toggle("hidden", unreadCount === 0);
    }

    if (bellCount) {
        bellCount.textContent = String(unreadCount);
        bellCount.classList.toggle("hidden", unreadCount === 0);
    }
}

function getFilteredTasks(options = {}) {
    const skipViewFilter = options.skipViewFilter === true;
    let tasks = [...store.tasks];

    // 1. Sidebar views
    if (!skipViewFilter) {
        const today = new Date().toISOString().split("T")[0];
        if (currentView === "due-week") {
            const nextWeek = new Date();
            nextWeek.setDate(nextWeek.getDate() + 7);
            const nextWeekString = nextWeek.toISOString().split("T")[0];
            tasks = tasks.filter(
                (task) => task.dueDate && task.dueDate >= today && task.dueDate <= nextWeekString
            );
        } else if (currentView === "portfolio") {
            tasks = tasks.filter((task) => task.category === "Project");
        } else if (currentView === "agreements") {
            tasks = tasks.filter((task) => task.category === "Agreement");
        } else if (currentView === "follow-up") {
            tasks = tasks.filter(
                (task) => task.followUp && task.followUp <= today && task.status !== "Done"
            );
        } else if (currentView === "expiring-soon") {
            const thirtyDaysOut = new Date();
            thirtyDaysOut.setDate(thirtyDaysOut.getDate() + 30);
            const thirtyDayStr = thirtyDaysOut.toISOString().split("T")[0];
            tasks = tasks.filter(
                (task) =>
                    task.category === "Agreement" &&
                    task.expiryDate &&
                    task.expiryDate <= thirtyDayStr &&
                    task.status !== "Done"
            );
        }
    }

    // 2. Exact Filters
    if (currentFilter.entityId) {
        tasks = tasks.filter((task) => task.entityId === currentFilter.entityId);
    }

    if (currentFilter.partnerId) {
        tasks = tasks.filter((task) => taskHasPartner(task, currentFilter.partnerId));
    }

    if (currentFilter.sectorKey) {
        tasks = tasks.filter((task) => taskHasSector(task, currentFilter.sectorKey));
    }

    // 3. Search text
    const searchRaw = normalizeSearchToken(document.getElementById("global-search")?.value || "");
    if (searchRaw) {
        tasks = tasks.filter((task) => {
            const tagsText = (task.tags || []).join(" ");
            const entityName = getEntityName(task.entityId);
            const partnerNames = getTaskPartnerNames(task).join(" ");
            const sectorLabels = getTaskSectorKeys(task)
                .map((key) => getSectorLabel(key))
                .join(" ");

            const haystack = normalizeSearchToken(
                [
                    task.title,
                    task.notes,
                    task.owner,
                    tagsText,
                    entityName,
                    partnerNames,
                    sectorLabels
                ].join(" ")
            );

            return haystack.includes(searchRaw);
        });
    }

    return tasks;
}

function renderViews() {
    const kanbanBoard = document.getElementById("kanban-board");
    const listView = document.getElementById("list-view");
    const matrixView = document.getElementById("matrix-view");
    const layoutToggle = document.querySelector(".view-toggle");

    const kbView = document.getElementById("knowledge-base-view");
    const dossierView = document.getElementById("entity-dossier");
    const notificationsView = document.getElementById("notifications-view");

    if (currentView === "entity-dossier" && currentFilter.entityId) {
        kanbanBoard.classList.add("hidden");
        listView.classList.add("hidden");
        matrixView.classList.add("hidden");
        if (kbView) kbView.classList.add("hidden");
        if (dossierView) dossierView.classList.remove("hidden");
        if (notificationsView) notificationsView.classList.add("hidden");
        layoutToggle?.classList.add("hidden");
        renderEntityDossier(currentFilter.entityId);
        return;
    }
    if (dossierView) dossierView.classList.add("hidden");

    if (currentView === "knowledge-base") {
        kanbanBoard.classList.add("hidden");
        listView.classList.add("hidden");
        matrixView.classList.add("hidden");
        if (kbView) kbView.classList.remove("hidden");
        if (notificationsView) notificationsView.classList.add("hidden");
        layoutToggle?.classList.add("hidden");
        renderKnowledgeBaseView();
        return;
    }
    if (kbView) kbView.classList.add("hidden");

    if (currentView === "notifications") {
        kanbanBoard.classList.add("hidden");
        listView.classList.add("hidden");
        matrixView.classList.add("hidden");
        if (notificationsView) notificationsView.classList.remove("hidden");
        layoutToggle?.classList.add("hidden");
        renderNotificationsView();
        return;
    }
    if (notificationsView) notificationsView.classList.add("hidden");

    if (currentView === "matrix") {
        kanbanBoard.classList.add("hidden");
        listView.classList.add("hidden");
        matrixView.classList.remove("hidden");
        layoutToggle?.classList.add("hidden");
        renderMatrixView();
        return;
    }

    matrixView.classList.add("hidden");
    layoutToggle?.classList.remove("hidden");

    const tasks = getFilteredTasks();

    // Agreements summary bar
    const summaryBar = document.getElementById("agreements-summary-bar");
    if (currentView === "agreements") {
        const allAgreements = store.tasks.filter((t) => t.category === "Agreement");
        const signed = allAgreements.filter((t) => t.status === "Done").length;
        const thirtyDayStr = new Date(Date.now() + 30 * 86400000).toISOString().split("T")[0];
        const expiring = allAgreements.filter((t) => t.expiryDate && t.expiryDate <= thirtyDayStr && t.status !== "Done").length;
        if (summaryBar) {
            summaryBar.classList.remove("hidden");
            summaryBar.innerHTML = `
                <span class="matrix-stat"><strong>${allAgreements.length}</strong> اتفاقية</span>
                <span class="matrix-stat"><strong>${signed}</strong> مكتملة/موقعة</span>
                ${expiring > 0 ? `<span class="matrix-stat danger"><strong>${expiring}</strong> تنتهي قريباً</span>` : ""}
            `;
        }
    } else if (summaryBar) {
        summaryBar.classList.add("hidden");
    }

    if (currentLayout === "kanban") {
        kanbanBoard.classList.remove("hidden");
        listView.classList.add("hidden");
        renderKanban(tasks);
    } else {
        kanbanBoard.classList.add("hidden");
        listView.classList.remove("hidden");
        renderList(tasks);
    }
}

function renderKanban(tasks) {
    const board = document.getElementById("kanban-board");
    board.innerHTML = "";

    COLUMNS.forEach((column) => {
        const columnTasks = tasks.filter((task) => task.status === column.id);

        const columnElement = document.createElement("div");
        columnElement.className = "kanban-column";
        const cardsHtml = columnTasks.length > 0
            ? columnTasks.map((task) => generateCardHtml(task)).join("")
            : '<div class="kanban-empty-state"><i class="ph ph-tray"></i><p>لا توجد عناصر</p></div>';

        columnElement.innerHTML = `
            <div class="kanban-header" style="border-top: 4px solid ${column.color}; border-radius: 8px 8px 0 0;">
                <h3>${column.title} <span class="count-badge">${columnTasks.length}</span></h3>
            </div>
            <div class="kanban-cards" data-status="${column.id}" ondragover="app.allowDrop(event)" ondrop="app.drop(event)">
                ${cardsHtml}
            </div>
        `;
        board.appendChild(columnElement);
    });
}

function highlightSearch(text) {
    const raw = document.getElementById("global-search")?.value || "";
    if (!raw.trim()) return escapeHtml(text);
    const escaped = escapeHtml(text);
    const searchEscaped = raw.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    try {
        return escaped.replace(new RegExp("(" + searchEscaped + ")", "gi"), '<mark class="search-highlight">$1</mark>');
    } catch (_) {
        return escaped;
    }
}

function generateCardHtml(task) {
    const entity = getEntityName(task.entityId);
    const partnerNames = getTaskPartnerNames(task);
    const sectorKeys = getTaskSectorKeys(task);
    const sectors = sectorKeys.map((key) => getSectorLabel(key));
    const statusMeta = getCategoryStatusMeta(task);
    const urgencyMeta = getTaskUrgencyMeta(task);
    const checklist = getChecklistProgress(task);
    const ministerSyncMeta = getMinisterPublishSyncMeta(task);

    // Category badge color
    const catClass = { Agreement: "badge-agreement", Project: "badge-project", Meeting: "badge-meeting", Visit: "badge-visit", Task: "badge-task" }[task.category] || "badge-task";
    let badges = `<span class="badge category ${catClass}">${escapeHtml(task.category || "Task")}</span>`;
    badges += `<span class="badge status-label status-${statusMeta.tone}">${escapeHtml(statusMeta.label)}</span>`;

    if (entity && entity !== "-") badges += `<span class="badge entity">${escapeHtml(entity)}</span>`;

    if (partnerNames.length > 0) {
        const firstPartners = partnerNames.slice(0, 2);
        const overflow = partnerNames.length - firstPartners.length;
        badges += `<span class="badge partner">${escapeHtml(firstPartners.join("، "))}${overflow > 0 ? ` +${overflow}` : ""
            }</span>`;
    }

    // Follow up queue logic
    const today = new Date().toISOString().split("T")[0];
    if (task.followUp && task.followUp <= today && task.status !== "Done") {
        badges += `<span class="badge due"><i class="ph ph-warning"></i> متابعة مطلوبة!</span>`;
    }

    if (urgencyMeta) {
        const urgencyIcon = urgencyMeta.level === "overdue" ? "ph-warning-octagon" : "ph-warning-circle";
        badges += `<span class="badge urgency-badge urgency-${urgencyMeta.level}"><i class="ph ${urgencyIcon}"></i> ${escapeHtml(urgencyMeta.label)}</span>`;
    }

    if (checklist.total > 0) {
        badges += `<span class="badge checklist-progress-badge checklist-${checklist.level}"><i class="ph ph-checks"></i> ${checklist.done}/${checklist.total}</span>`;
    }

    sectorKeys.forEach((key, idx) => {
        const label = sectors[idx];
        const isActivity = getSectorType(key) === "activity";
        const icon = isActivity ? "ph-lightning" : "ph-grid-four";
        const badgeCls = isActivity ? "badge tag badge-activity" : "badge tag badge-sector";
        badges += `<span class="${badgeCls}" onclick="event.stopPropagation(); app.setFilter('sector', '${key}')" style="cursor:pointer;" title="فلترة حسب: ${escapeHtml(label)}"><i class="ph ${icon}"></i> ${escapeHtml(label)}</span>`;
    });

    if (task.publishedToMinister) {
        badges += `<span class="badge publish-badge"><i class="ph ph-shield-check"></i> منشور للوزير</span>`;
        if (ministerSyncMeta?.stale) {
            badges += `<span class="badge minister-stale-badge" title="${escapeHtml(ministerSyncMeta.label || "")}"><i class="ph ph-clock-countdown"></i> تحديث الوزير متأخر</span>`;
        }
    }

    let dueDateClass = "";
    if (task.dueDate) {
        if (urgencyMeta?.level === "overdue") dueDateClass = "due-overdue";
        else if (urgencyMeta?.level === "urgent" || urgencyMeta?.level === "soon") dueDateClass = "due-urgent";
        else dueDateClass = "due-ok";
    }

    // Quick status select
    const statusOptions = COLUMNS.map(
        (col) => `<option value="${col.id}" ${task.status === col.id ? "selected" : ""}>${col.title.split("(")[0].trim()}</option>`
    ).join("");

    const cardClasses = ["task-card"];
    if (urgencyMeta) cardClasses.push(`urgency-${urgencyMeta.level}`);
    if (checklist.total > 0) cardClasses.push(`checklist-${checklist.level}`);
    if (ministerSyncMeta?.stale) cardClasses.push("minister-stale");

    return `
        <div class="${cardClasses.join(" ")}" draggable="true" ondragstart="app.drag(event, '${task.id}')" onclick="app.openTaskModal('${task.id}')">
            <div class="card-header">
                <i class="ph ph-dots-six-vertical drag-handle"></i>
                <div class="card-title">${highlightSearch(task.title)}</div>
            </div>
            ${checklist.total > 0 ? `
            <div class="card-progress-container">
                <div class="card-progress-head">
                    <span>المهام الفرعية</span>
                    <span>${checklist.done}/${checklist.total} · ${checklist.percent}%</span>
                </div>
                <div class="checklist-progress-bar">
                    <div class="checklist-progress-fill checklist-${checklist.level}" style="width: ${checklist.percent}%"></div>
                </div>
            </div>
            ` : ''}
            <div class="card-badges" style="margin-top:0.5rem;">
                ${badges}
            </div>
            <div class="card-footer">
                <div class="card-meta">
                    <i class="ph ph-user"></i> ${escapeHtml(task.owner || "غير محدد")}
                </div>
                ${task.dueDate
            ? `<div class="card-meta ${dueDateClass}"><i class="ph ph-calendar"></i> ${escapeHtml(task.dueDate)}</div>`
            : ""
        }
                <select class="quick-status-select" onclick="event.stopPropagation()"
                    onchange="event.stopPropagation(); app.quickStatusChange('${task.id}', this.value)">
                    ${statusOptions}
                </select>
            </div>
        </div>
    `;
}

function renderList(tasks) {
    // Apply sorting
    if (app._listSortField) {
        const field = app._listSortField;
        const dir = app._listSortAsc ? 1 : -1;
        tasks = [...tasks].sort((a, b) => {
            let va, vb;
            if (field === "entity") {
                va = getEntityName(a.entityId) || "";
                vb = getEntityName(b.entityId) || "";
            } else {
                va = a[field] || "";
                vb = b[field] || "";
            }
            return va.localeCompare(vb, "ar") * dir;
        });
    }
    const tbody = document.getElementById("list-tbody");
    tbody.innerHTML = tasks
        .map((task) => {
            const entity = getEntityName(task.entityId);
            const partners = getTaskPartnerNames(task).join("، ") || "-";
            const sectors = getTaskSectorKeys(task)
                .map((key) => getSectorLabel(key))
                .join("، ");
            const statusMeta = getCategoryStatusMeta(task);

            return `
            <tr onclick="app.openTaskModal('${task.id}')">
                <td style="font-weight:600;">${escapeHtml(task.title)}</td>
                <td><span class="badge status-label status-${statusMeta.tone}">${escapeHtml(statusMeta.label)}</span></td>
                <td>${escapeHtml(entity || "-")}</td>
                <td>${escapeHtml(partners)}</td>
                <td>${escapeHtml(sectors || "-")}</td>
                <td>${escapeHtml(task.dueDate || "-")}</td>
                <td>${escapeHtml(task.followUp || "-")}</td>
                <td>${escapeHtml(task.owner || "-")}</td>
            </tr>
        `;
        })
        .join("");
}

function getMatrixSectorKeys() {
    const sectorKeys = new Set();

    store.partners.forEach((partner) => {
        getPartnerSectorKeys(partner).forEach((key) => sectorKeys.add(key));
    });

    store.tasks.forEach((task) => {
        getTaskSectorKeys(task).forEach((key) => sectorKeys.add(key));
    });

    store.assignments.forEach((assignment) => {
        if (assignment.sectorKey) {
            sectorKeys.add(assignment.sectorKey);
            ensureSectorExists(assignment.sectorKey, getSectorLabel(assignment.sectorKey));
        }
    });

    if (sectorKeys.size === 0) {
        sectorKeys.add("general");
    }

    return Array.from(sectorKeys)
        .filter((key) => isDomainSector(key)) // Exclude activity sectors from matrix
        .map((key) => ({ key, label: getSectorLabel(key) }))
        .sort((a, b) => {
            if (a.key === "general") return -1;
            if (b.key === "general") return 1;
            return a.label.localeCompare(b.label, "ar");
        });
}

function getPartnerSectorWorkload(partnerId, sectorKey) {
    return store.tasks.filter(
        (task) =>
            taskHasPartner(task, partnerId) &&
            taskHasSector(task, sectorKey) &&
            task.status !== "Done"
    ).length;
}

function getMatrixSummaryStats() {
    const tasks = getFilteredTasks({ skipViewFilter: true });
    let requiredSlots = 0;
    let filledSlots = 0;

    tasks.forEach((task) => {
        const sectors = getTaskSectorKeys(task);
        sectors.forEach((sectorKey) => {
            requiredSlots += 1;
            const hasAssignment = getAssignmentsForTask(task.id, sectorKey).length > 0;
            if (hasAssignment) filledSlots += 1;
        });
    });

    return {
        partners: store.partners.length,
        sectors: getMatrixSectorKeys().length,
        tasks: tasks.length,
        gaps: Math.max(requiredSlots - filledSlots, 0)
    };
}

function renderMatrixView() {
    const summary = document.getElementById("matrix-summary");
    const stats = getMatrixSummaryStats();

    summary.innerHTML = `
        <span class="matrix-stat"><strong>${stats.partners}</strong> شركاء</span>
        <span class="matrix-stat"><strong>${stats.sectors}</strong> قطاعات</span>
        <span class="matrix-stat"><strong>${stats.tasks}</strong> مشاريع/مهام</span>
        <span class="matrix-stat danger"><strong>${stats.gaps}</strong> فجوات إسناد</span>
    `;

    document.querySelectorAll("[data-matrix-mode]").forEach((button) => {
        button.classList.toggle("active", button.getAttribute("data-matrix-mode") === currentMatrixMode);
    });

    if (currentMatrixMode === "capability") {
        renderCapabilityHeatmap();
    } else {
        renderProjectAssignmentBoard();
    }
}

function renderCapabilityHeatmap() {
    const matrixContent = document.getElementById("matrix-content");
    const sectors = getMatrixSectorKeys();
    const partners = [...store.partners].sort((a, b) => a.name.localeCompare(b.name, "ar"));

    if (partners.length === 0) {
        matrixContent.innerHTML = `
            <div class="matrix-empty-state">
                <i class="ph ph-handshake"></i>
                <h3>لا يوجد شركاء بعد</h3>
                <p>أضف شركاء وتخصصاتهم (Tags) لتظهر مصفوفة القدرات.</p>
            </div>
        `;
        return;
    }

    const headerCells = sectors
        .map(
            (sector) => `
        <th class="matrix-col-header">${escapeHtml(sector.label)}</th>
    `
        )
        .join("");

    const rows = partners
        .map((partner) => {
            const capabilitySet = new Set(getPartnerSectorKeys(partner));
            const cells = sectors
                .map((sector) => {
                    const hasCapability = capabilitySet.has(sector.key);
                    const workload = hasCapability
                        ? getPartnerSectorWorkload(partner.id, sector.key)
                        : 0;

                    if (!hasCapability) {
                        return `<td><span class="matrix-cell-miss">-</span></td>`;
                    }

                    return `
                        <td>
                            <button class="matrix-cell-hit" onclick="app.focusPartnerSector('${partner.id}', '${sector.key}')" title="عرض مهام ${escapeHtml(
                        partner.name
                    )} في قطاع ${escapeHtml(sector.label)}">
                                <i class="ph ph-check"></i>
                                ${workload > 0
                            ? `<span class="matrix-workload">${workload}</span>`
                            : ""
                        }
                            </button>
                        </td>
                    `;
                })
                .join("");

            return `
                <tr>
                    <th class="matrix-row-header">${escapeHtml(partner.name)}</th>
                    ${cells}
                </tr>
            `;
        })
        .join("");

    matrixContent.innerHTML = `
        <div class="matrix-table-wrap">
            <table class="matrix-table capability-table">
                <thead>
                    <tr>
                        <th class="matrix-corner">الشريك</th>
                        ${headerCells}
                    </tr>
                </thead>
                <tbody>
                    ${rows}
                </tbody>
            </table>
        </div>
        <p class="matrix-tip">انقر على أي خلية خضراء لعرض المهام المطابقة مباشرة في لوحة المهام.</p>
    `;
}

function groupTasksByEntity(tasks) {
    const map = new Map();

    tasks.forEach((task) => {
        const key = task.entityId || "no-entity";
        const name = task.entityId ? getEntityName(task.entityId) : "غير محدد";

        if (!map.has(key)) {
            map.set(key, {
                entityId: key,
                entityName: name,
                tasks: []
            });
        }

        map.get(key).tasks.push(task);
    });

    return Array.from(map.values()).sort((a, b) => a.entityName.localeCompare(b.entityName, "ar"));
}

function renderProjectAssignmentBoard() {
    const matrixContent = document.getElementById("matrix-content");
    const tasks = getFilteredTasks({ skipViewFilter: true });

    if (tasks.length === 0) {
        matrixContent.innerHTML = `
            <div class="matrix-empty-state">
                <i class="ph ph-clipboard-text"></i>
                <h3>لا توجد مهام لعرضها</h3>
                <p>أضف مشاريع/مهام أو أزل التصفية الحالية.</p>
            </div>
        `;
        return;
    }

    const entityGroups = groupTasksByEntity(tasks);

    matrixContent.innerHTML = entityGroups
        .map((group) => {
            const cards = group.tasks
                .map((task) => {
                    const sectors = getTaskSectorKeys(task)
                        .map((key) => ({ key, label: getSectorLabel(key) }))
                        .sort((a, b) => {
                            if (a.key === "general") return -1;
                            if (b.key === "general") return 1;
                            return a.label.localeCompare(b.label, "ar");
                        });

                    const sectorSlots = sectors
                        .map((sector) => {
                            const assignments = getAssignmentsForTask(task.id, sector.key);
                            const capablePartners = getCapablePartnersForSector(sector.key);

                            const assignmentBadges = assignments.length
                                ? assignments
                                    .map((assignment) => {
                                        const partnerName = getPartnerName(assignment.partnerId);
                                        return `
                                            <span class="assignment-badge ${assignment.role === "primary" ? "primary" : "secondary"
                                            }">
                                                ${escapeHtml(partnerName)}
                                                <button class="assignment-remove" title="إلغاء الإسناد" onclick="event.stopPropagation(); app.removeAssignment('${assignment.id}')">
                                                    <i class="ph ph-x"></i>
                                                </button>
                                            </span>
                                        `;
                                    })
                                    .join("")
                                : `<span class="assignment-gap-label"><i class="ph ph-warning-circle"></i> غير مسند</span>`;

                            const emptyOptionLabel = assignments.length
                                ? "+ إضافة شريك داعم"
                                : "+ إسناد شريك";

                            const options = capablePartners
                                .map(
                                    (partner) =>
                                        `<option value="${partner.id}">${escapeHtml(partner.name)}</option>`
                                )
                                .join("");

                            return `
                                <div class="assignment-slot ${assignments.length ? "filled" : "gap"}">
                                    <div class="assignment-slot-header">
                                        <span class="sector-pill">${escapeHtml(sector.label)}</span>
                                    </div>
                                    <div class="assignment-slot-body">
                                        <div class="assignment-badges">${assignmentBadges}</div>
                                        <select class="assignment-select" onchange="app.assignPartnerToSector('${task.id}', '${sector.key}', this.value, '${assignments.length ? "backup" : "primary"
                                }')">
                                            <option value="">${emptyOptionLabel}</option>
                                            ${options}
                                        </select>
                                    </div>
                                </div>
                            `;
                        })
                        .join("");

                    return `
                        <article class="assignment-card">
                            <div class="assignment-card-header">
                                <div>
                                    <h4>${escapeHtml(task.title)}</h4>
                                    <p>
                                        الحالة: ${escapeHtml(task.status || "-")} ${task.dueDate ? `• الاستحقاق: ${escapeHtml(task.dueDate)}` : ""
                        }
                                    </p>
                                </div>
                                <button class="btn secondary" onclick="app.openTaskModal('${task.id}')">
                                    <i class="ph ph-pencil-simple"></i>
                                    فتح
                                </button>
                            </div>
                            <div class="assignment-slots-grid">
                                ${sectorSlots}
                            </div>
                        </article>
                    `;
                })
                .join("");

            return `
                <details class="matrix-entity-group" open>
                    <summary>
                        <span>${escapeHtml(group.entityName)}</span>
                        <span class="entity-count">${group.tasks.length} عناصر</span>
                    </summary>
                    <div class="matrix-entity-body">
                        ${cards}
                    </div>
                </details>
            `;
        })
        .join("");
}

function renderEntityDossier(entityId) {
    const container = document.getElementById("dossier-content");
    if (!container) return;
    const entity = store.entities.find((e) => e.id === entityId);
    if (!entity) { container.innerHTML = "<p>جهة غير موجودة</p>"; return; }

    const tasks = store.tasks.filter((t) => t.entityId === entityId);
    const byCategory = {};
    const byStatus = {};
    tasks.forEach((t) => {
        byCategory[t.category || "Task"] = (byCategory[t.category || "Task"] || 0) + 1;
        byStatus[t.status || "Now"] = (byStatus[t.status || "Now"] || 0) + 1;
    });

    // Partners involved
    const partnerIds = new Set();
    tasks.forEach((t) => {
        getTaskPartnerIds(t).forEach((pid) => partnerIds.add(pid));
    });
    const partners = store.partners.filter((p) => partnerIds.has(p.id));

    // Agreements
    const agreements = tasks.filter((t) => t.category === "Agreement");
    const overdue = tasks.filter((t) => t.dueDate && t.dueDate < new Date().toISOString().split("T")[0] && t.status !== "Done");

    // Notes
    const notes = entity.notesEntries || [];

    let html = `
        <div class="dossier-header">
            <div>
                <h2><i class="ph ph-buildings"></i> ${escapeHtml(entity.name)}</h2>
                ${(entity.tags || []).length > 0 ? `<div class="dossier-tags">${entity.tags.map((t) => '<span class="tag">' + escapeHtml(t) + '</span>').join("")}</div>` : ""}
            </div>
            <button class="btn secondary" onclick="currentView='all-tasks'; renderAll();">
                <i class="ph ph-arrow-left"></i> رجوع
            </button>
        </div>

        <div class="dossier-stats">
            <div class="stat-card"><div class="stat-number">${tasks.length}</div><div class="stat-label">إجمالي المهام</div></div>
            <div class="stat-card"><div class="stat-number">${agreements.length}</div><div class="stat-label">الاتفاقيات</div></div>
            <div class="stat-card"><div class="stat-number">${partners.length}</div><div class="stat-label">الشركاء</div></div>
            <div class="stat-card ${overdue.length > 0 ? "stat-danger" : ""}"><div class="stat-number">${overdue.length}</div><div class="stat-label">متأخرة</div></div>
        </div>`;

    // Status breakdown
    html += `<div class="dossier-section"><h3>حسب الحالة</h3><div class="dossier-breakdown">`;
    Object.entries(byStatus).forEach(([status, count]) => {
        html += `<span class="badge">${escapeHtml(status)}: ${count}</span>`;
    });
    html += `</div></div>`;

    // Category breakdown
    html += `<div class="dossier-section"><h3>حسب الفئة</h3><div class="dossier-breakdown">`;
    Object.entries(byCategory).forEach(([cat, count]) => {
        html += `<span class="badge">${escapeHtml(cat)}: ${count}</span>`;
    });
    html += `</div></div>`;

    // Partners
    if (partners.length > 0) {
        html += `<div class="dossier-section"><h3><i class="ph ph-handshake"></i> الشركاء المرتبطون</h3><div class="dossier-breakdown">`;
        partners.forEach((p) => {
            html += `<span class="badge partner" style="cursor:pointer" onclick="app.setFilter('partner','${p.id}')">${escapeHtml(p.name)}</span>`;
        });
        html += `</div></div>`;
    }

    // Contacts
    const entityContacts = (store.contacts || []).filter((c) => c.entityId === entityId);
    if (entityContacts.length > 0) {
        html += `<div class="dossier-section"><h3><i class="ph ph-address-book"></i> جهات الاتصال (${entityContacts.length})</h3><div class="contacts-grid">`;
        entityContacts.forEach((c) => {
            html += `<div class="contact-card" onclick="app.openContactModal('${c.id}')">
                <div class="contact-card-name">${escapeHtml(c.name)}</div>
                ${c.role ? `<div class="contact-card-role">${escapeHtml(c.role)}</div>` : ""}
                <div class="contact-card-info">
                    ${c.phone ? `<a href="tel:${escapeHtml(c.phone)}" onclick="event.stopPropagation()"><i class="ph ph-phone"></i> ${escapeHtml(c.phone)}</a>` : ""}
                    ${c.email ? `<a href="mailto:${escapeHtml(c.email)}" onclick="event.stopPropagation()"><i class="ph ph-envelope"></i> ${escapeHtml(c.email)}</a>` : ""}
                </div>
                ${c.notes ? `<div class="contact-card-notes">${escapeHtml(c.notes)}</div>` : ""}
            </div>`;
        });
        html += `</div><button class="btn secondary mt-2" onclick="app.openContactModal(null, '${entityId}')"><i class="ph ph-user-plus"></i> إضافة جهة اتصال</button></div>`;
    } else {
        html += `<div class="dossier-section"><h3><i class="ph ph-address-book"></i> جهات الاتصال</h3><p style="color:var(--text-muted)">لا توجد جهات اتصال لهذه الجهة.</p><button class="btn secondary mt-2" onclick="app.openContactModal(null, '${entityId}')"><i class="ph ph-user-plus"></i> إضافة جهة اتصال</button></div>`;
    }

    // Notes
    if (notes.length > 0) {
        html += `<div class="dossier-section"><h3><i class="ph ph-note"></i> الملاحظات (${notes.length})</h3>`;
        notes.forEach((note) => {
            html += `<div class="dossier-note">${renderMarkdown(note.content)}<div class="note-date">${new Date(note.updatedAt || note.createdAt).toLocaleDateString("ar-SA")}</div></div>`;
        });
        html += `</div>`;
    }

    // Recent tasks
    const recentTasks = [...tasks].sort((a, b) => new Date(b.updatedAt || b.createdAt || 0) - new Date(a.updatedAt || a.createdAt || 0)).slice(0, 10);
    if (recentTasks.length > 0) {
        html += `<div class="dossier-section"><h3><i class="ph ph-clock"></i> آخر المهام</h3><table class="data-table"><thead><tr><th>العنوان</th><th>الفئة</th><th>الحالة</th><th>تاريخ الاستحقاق</th></tr></thead><tbody>`;
        recentTasks.forEach((t) => {
            html += `<tr onclick="app.openTaskModal('${t.id}')" style="cursor:pointer"><td style="font-weight:600">${escapeHtml(t.title)}</td><td>${escapeHtml(t.category || "Task")}</td><td><span class="badge">${escapeHtml(t.status)}</span></td><td>${escapeHtml(t.dueDate || "-")}</td></tr>`;
        });
        html += `</tbody></table></div>`;
    }

    container.innerHTML = html;
}

function renderKnowledgeBaseView() {
    const container = document.getElementById("kb-entries");
    if (!container) return;
    const entries = store.knowledgeBase || [];
    if (entries.length === 0) {
        container.innerHTML = `<div class="kb-empty"><i class="ph ph-notebook" style="font-size:2rem;opacity:0.4"></i><p>لا توجد مستندات بعد. أضف أول مستند لقاعدة المعرفة.</p></div>`;
        return;
    }
    container.innerHTML = entries
        .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
        .map((entry) => {
            const preview = entry.content ? entry.content.substring(0, 200) : "";
            const tagsHtml = (entry.tags || []).map((t) => `<span class="tag">${escapeHtml(t)}</span>`).join("");
            const dateStr = entry.updatedAt ? new Date(entry.updatedAt).toLocaleDateString("ar-SA") : "";
            const historyCount = (entry.history || []).length;
            return `<div class="kb-card" onclick="app.openKBEditor('${entry.id}')">
                <h3 class="kb-card-title">${escapeHtml(entry.title || "بدون عنوان")}</h3>
                <div class="kb-preview">${renderMarkdown(preview)}${entry.content && entry.content.length > 200 ? "…" : ""}</div>
                <div class="kb-meta">
                    <span><i class="ph ph-clock"></i> ${dateStr}</span>
                    ${historyCount > 0 ? `<span><i class="ph ph-clock-counter-clockwise"></i> ${historyCount} تعديل</span>` : ""}
                </div>
                ${tagsHtml ? `<div class="kb-tags">${tagsHtml}</div>` : ""}
            </div>`;
        })
        .join("");
}

function renderNotificationsView() {
    const container = document.getElementById("notifications-list");
    if (!container) return;

    const visibleNotifications = (store.notifications || []).filter(
        (notification) => notification && notification.status !== "dismissed" && !notification.deletedAt
    );

    if (visibleNotifications.length === 0) {
        container.innerHTML = `
            <div class="notifications-empty">
                <i class="ph ph-check-circle"></i>
                <p>لا توجد إشعارات حالياً.</p>
            </div>
        `;
        return;
    }

    container.innerHTML = visibleNotifications
        .map((notification) => {
            const isUnread = notification.status === "unread";
            const dueDate = notification.dueAt
                ? new Date(notification.dueAt).toLocaleDateString("ar-SA")
                : new Date(notification.createdAt || Date.now()).toLocaleDateString("ar-SA");
            const severityClass = `severity-${notification.severity || "info"}`;

            return `
                <article class="notification-card ${isUnread ? "unread" : ""} ${severityClass}">
                    <div class="notification-main">
                        <h3>${escapeHtml(notification.title || "تنبيه")}</h3>
                        <p>${escapeHtml(notification.message || "")}</p>
                        <div class="notification-meta">
                            <span><i class="ph ph-calendar"></i> ${escapeHtml(dueDate)}</span>
                            ${notification.taskId
                    ? `<button class="btn secondary xs" onclick="app.openTaskModal('${notification.taskId}')"><i class="ph ph-arrow-up-right"></i> فتح المهمة</button>`
                    : ""
                }
                        </div>
                    </div>
                    <div class="notification-actions">
                        ${isUnread
                    ? `<button class="btn secondary xs" onclick="app.markNotificationRead('${notification.id}')"><i class="ph ph-check"></i> تمت القراءة</button>`
                    : ""
                }
                        <button class="btn secondary xs" onclick="app.dismissNotification('${notification.id}')"><i class="ph ph-eye-slash"></i> إخفاء</button>
                    </div>
                </article>
            `;
        })
        .join("");
}

function renderActiveFilters() {
    const container = document.getElementById("active-filters");
    const chips = [];

    if (currentFilter.entityId) {
        chips.push(`
            <div class="filter-chip">
                جهة: ${escapeHtml(getEntityName(currentFilter.entityId))}
                <i class="ph ph-x close" onclick="app.clearSingleFilter('entityId')"></i>
            </div>
        `);
    }

    if (currentFilter.partnerId) {
        chips.push(`
            <div class="filter-chip">
                شريك: ${escapeHtml(getPartnerName(currentFilter.partnerId))}
                <i class="ph ph-x close" onclick="app.clearSingleFilter('partnerId')"></i>
            </div>
        `);
    }

    if (currentFilter.sectorKey) {
        const sectorFilterType = getSectorType(currentFilter.sectorKey) === "activity" ? "نشاط" : "قطاع";
        chips.push(`
            <div class="filter-chip">
                ${sectorFilterType}: ${escapeHtml(getSectorLabel(currentFilter.sectorKey))}
                <i class="ph ph-x close" onclick="app.clearSingleFilter('sectorKey')"></i>
            </div>
        `);
    }

    if (chips.length > 1) {
        chips.push(`
            <div class="filter-chip filter-chip-clear" onclick="app.clearFilter()">
                <i class="ph ph-funnel-x"></i> مسح كل الفلاتر
            </div>
        `);
    }

    container.innerHTML = chips.join("");
}

function clearFilter() {
    currentFilter = {
        entityId: null,
        partnerId: null,
        sectorKey: null
    };
    renderAll();
}

function populateSelects() {
    const entitySelect = document.getElementById("task-entity");
    entitySelect.innerHTML =
        '<option value="">--- لا يوجد ---</option>' +
        store.entities.map((entity) => `<option value="${entity.id}">${escapeHtml(entity.name)}</option>`).join("");

    const partnerSelect = document.getElementById("task-partner");
    partnerSelect.innerHTML =
        '<option value="">--- لا يوجد ---</option>' +
        store.partners.map((partner) => `<option value="${partner.id}">${escapeHtml(partner.name)}</option>`).join("");
}

// --- API Logic for interactions ---

const app = {
    isLocalMode: () => isLocalModeEnabled(),
    escapeHtml: (value) => escapeHtml(value),

    requestLogin: async () => {
        // Exit local mode to allow real auth/session flow.
        clearLocalModeFlags();
        // If already in-app, show the gate for re-login
        showAuthGate();
        showAuthForm("auth-form-login");
    },

    submitLogin: async () => {
        if (!initSupabaseClient()) {
            alert("Supabase غير مهيأ في هذا المشروع.");
            return;
        }

        const emailInput = document.getElementById("auth-email");
        const passwordInput = document.getElementById("auth-password");
        const email = (emailInput?.value || "").trim();
        const password = (passwordInput?.value || "").trim();
        const usePassword = password.length > 0;
        if (!email) { emailInput?.focus(); return; }

        const btn = document.getElementById("auth-submit-btn");
        btn.disabled = true;
        btn.innerHTML = usePassword
            ? '<i class="ph ph-spinner ph-spin"></i> جاري تسجيل الدخول...'
            : '<i class="ph ph-spinner ph-spin"></i> جاري الإرسال...';

        let error = null;
        if (usePassword) {
            const res = await supabaseSyncState.client.auth.signInWithPassword({
                email,
                password
            });
            error = res.error;
        } else {
            const res = await supabaseSyncState.client.auth.signInWithOtp({
                email,
                options: { emailRedirectTo: `${window.location.origin}/` }
            });
            error = res.error;
        }

        btn.disabled = false;
        btn.innerHTML = '<i class="ph ph-sign-in"></i> تسجيل الدخول / إرسال رابط';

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
                return;
            }
            const rateLimited =
                lowered.includes("rate") ||
                lowered.includes("limit") ||
                lowered.includes("too many") ||
                lowered.includes("over_email_send_rate_limit");
            if (rateLimited) {
                alert("تجاوزت حد إرسال البريد في Supabase حالياً. أعد المحاولة لاحقاً أو استخدم جلسة مسجلة مسبقاً.");
            } else {
                alert("تعذر إرسال رابط الدخول: " + rawMessage);
            }
            return;
        }

        if (usePassword) {
            showAuthForm("auth-form-loading");
            return;
        }
        showAuthForm("auth-form-sent");
    },

    enterLocalMode: () => {
        resetLocalTrackerData();
        localStorage.setItem("tracker_local_mode", "true");
        localStorage.removeItem("tracker_local_admin_preview");
        updateAuthUi();
        showApp();
    },

    showLoginForm: () => {
        const passwordInput = document.getElementById("auth-password");
        if (passwordInput) passwordInput.value = "";
        showAuthForm("auth-form-login");
    },

    logout: async () => {
        if (!supabaseSyncState.client) return;

        const { error } = await supabaseSyncState.client.auth.signOut();
        if (error) {
            alert("تعذر تسجيل الخروج: " + error.message);
            return;
        }

        authState.user = null;
        authState.teamId = null;
        authState.teamRole = null;
        supabaseSyncState.hydrated = false;
        clearLocalModeFlags();
        resetLocalTrackerData();
        updateAuthUi();
        showAuthGate();
        showAuthForm("auth-form-login");
    },

    inviteMemberPrompt: async () => {
        if (!supabaseSyncState.client) {
            alert("الاتصال مع Supabase غير متاح.");
            return;
        }

        if (!canInviteMembers()) {
            alert("تحتاج صلاحية Owner/Admin لدعوة أعضاء الفريق.");
            return;
        }

        const roleInput = prompt("الدور: owner أو admin أو member أو minister_viewer", "member");
        const role = (roleInput || "member").trim().toLowerCase();
        if (!["owner", "admin", "member", "minister_viewer"].includes(role)) {
            alert("دور غير صالح. استخدم owner أو admin أو member أو minister_viewer.");
            return;
        }

        // Minister viewer gets a dedicated modal for deterministic onboarding
        if (role === "minister_viewer") {
            app.openMinisterInviteModal();
            return;
        }

        const email = prompt("أدخل بريد العضو (يجب أن يكون سجل الدخول مرة واحدة على الأقل):");
        if (!email) return;

        const { data, error } = await supabaseSyncState.client.rpc("add_team_member_by_email", {
            member_email: email.trim(),
            member_role: role
        });

        if (error) {
            alert("فشلت الدعوة: " + error.message);
            return;
        }

        if (!data?.ok) {
            alert("لم تتم الإضافة: " + (data?.reason || "سبب غير معروف"));
            return;
        }

        alert("تمت إضافة العضو بنجاح.");
    },

    configureMinisterScopePrompt: async (userId, memberEmail = "") => {
        if (!supabaseSyncState.client || !getCurrentTeamId()) {
            alert("تمت إضافة الوزير. خصص نطاق الوزارة لاحقاً من Supabase.");
            return;
        }
        if (!userId) {
            alert("تمت إضافة الوزير، لكن لا يمكن تحديد معرف المستخدم تلقائياً. خصص نطاق الوزارة يدوياً من Supabase.");
            return;
        }

        const entities = Array.isArray(store.entities) ? store.entities : [];
        if (entities.length === 0) {
            alert("تمت إضافة الوزير، لكن لا توجد جهات/وزارات في النظام بعد لتعيين النطاق.");
            return;
        }

        const optionsText = entities
            .map((entity, index) => `${index + 1}) ${entity.name}`)
            .join("\n");
        const raw = prompt(
            `تمت إضافة ${memberEmail || "الوزير"}.\nاختر رقم الجهة/الوزارة المسموح بها (يمكن أكثر من رقم مفصول بفاصلة):\n\n${optionsText}`,
            "1"
        );
        if (!raw) {
            alert("تمت إضافة الوزير بدون نطاق. عيّن النطاق لاحقاً من قاعدة البيانات.");
            return;
        }

        const selectedIndexes = Array.from(
            new Set(
                raw
                    .split(",")
                    .map((value) => Number.parseInt(value.trim(), 10))
                    .filter((value) => Number.isInteger(value) && value >= 1 && value <= entities.length)
            )
        );

        if (selectedIndexes.length === 0) {
            alert("لم يتم التعرف على اختيار صحيح. أعد المحاولة أو عيّن النطاق من Supabase.");
            return;
        }

        const payload = selectedIndexes.map((index) => ({
            team_id: getCurrentTeamId(),
            user_id: userId,
            entity_id: entities[index - 1].id,
            created_by: authState.user ? authState.user.id : null
        }));

        const { error } = await supabaseSyncState.client
            .from("minister_access_scope")
            .upsert(payload, { onConflict: "team_id,user_id,entity_id" });

        if (error) {
            const message = String(error.message || "").toLowerCase();
            if (message.includes("minister_access_scope".toLowerCase()) && message.includes("does not exist")) {
                alert("تمت إضافة الوزير، لكن جداول لوحة الوزير غير مفعّلة بعد. شغّل migrations 009/010/011/012 ثم أعد تعيين النطاق.");
                return;
            }
            alert("تمت إضافة الوزير لكن فشل تعيين النطاق: " + error.message);
            return;
        }

        const selectedNames = selectedIndexes.map((index) => entities[index - 1].name).join("، ");
        alert(`تمت إضافة الوزير وربط صلاحياته بالجهة: ${selectedNames}`);
    },

    // ─── Deterministic Minister Invite Modal ──────────────
    openMinisterInviteModal: () => {
        const modal = document.getElementById("invite-minister-modal");
        if (!modal) return;

        // Clear form
        document.getElementById("im-email").value = "";
        const statusMsg = document.getElementById("im-status-msg");
        statusMsg.style.display = "none";
        document.getElementById("im-submit-btn").disabled = false;

        // Populate entity dropdown from current store
        const entitySelect = document.getElementById("im-entity");
        const entities = Array.isArray(store.entities) ? store.entities : [];
        entitySelect.innerHTML = '<option value="">— اختر الوزارة —</option>';
        entities.forEach((entity) => {
            const opt = document.createElement("option");
            opt.value = entity.id;
            opt.textContent = entity.name;
            entitySelect.appendChild(opt);
        });

        modal.classList.add("active");
    },

    submitMinisterInvite: async () => {
        const email = document.getElementById("im-email").value.trim();
        const entityId = document.getElementById("im-entity").value;
        const submitBtn = document.getElementById("im-submit-btn");

        // Validate
        if (!email) {
            app._showInviteStatus("يرجى إدخال البريد الإلكتروني", "error");
            return;
        }
        if (!entityId) {
            app._showInviteStatus("يرجى اختيار الوزارة / الجهة", "error");
            return;
        }

        if (!supabaseSyncState.client) {
            app._showInviteStatus("الاتصال مع Supabase غير متاح", "error");
            return;
        }

        submitBtn.disabled = true;
        app._showInviteStatus("جاري الإضافة وربط الصلاحيات...", "loading");

        try {
            // Step 1: Add as minister_viewer
            const { data, error } = await supabaseSyncState.client.rpc("add_team_member_by_email", {
                member_email: email,
                member_role: "minister_viewer"
            });

            if (error) {
                app._showInviteStatus("فشلت الدعوة: " + error.message, "error");
                submitBtn.disabled = false;
                return;
            }

            if (!data?.ok) {
                const reasonMap = {
                    "user_not_found": "المستخدم غير موجود. يجب أن يسجل دخول أولاً عبر البريد الإلكتروني.",
                    "not_allowed": "ليس لديك صلاحية لدعوة أعضاء.",
                    "no_current_team": "لا يوجد فريق نشط.",
                    "invalid_role": "دور غير صالح."
                };
                app._showInviteStatus(reasonMap[data?.reason] || ("لم تتم الإضافة: " + (data?.reason || "سبب غير معروف")), "error");
                submitBtn.disabled = false;
                return;
            }

            const userId = data.user_id;

            // Step 2: Create scope entry — tie this minister to exactly this entity
            const { error: scopeError } = await supabaseSyncState.client
                .from("minister_access_scope")
                .upsert([{
                    team_id: getCurrentTeamId(),
                    user_id: userId,
                    entity_id: entityId,
                    created_by: authState.user ? authState.user.id : null
                }], { onConflict: "team_id,user_id,entity_id" });

            if (scopeError) {
                const msg = String(scopeError.message || "").toLowerCase();
                if (msg.includes("minister_access_scope") && msg.includes("does not exist")) {
                    app._showInviteStatus("تمت إضافة الوزير لكن جداول لوحة الوزير غير مفعّلة بعد. شغّل migrations 009/010/011/012.", "error");
                } else {
                    app._showInviteStatus("تمت إضافة الوزير لكن فشل ربط الصلاحية: " + scopeError.message, "error");
                }
                submitBtn.disabled = false;
                return;
            }

            // Step 3: Success
            const entityName = (store.entities.find((e) => e.id === entityId) || {}).name || entityId;
            app._showInviteStatus(
                `تم بنجاح! تمت دعوة <strong>${escapeHtml(email)}</strong> كوزير مع صلاحية الاطلاع على: <strong>${escapeHtml(entityName)}</strong><br>` +
                `<span style="opacity:0.7;">عند دخوله من /minister/ سيرى فقط هذه الجهة.</span>`,
                "success"
            );

            // Audit
            queueAuditEvent("minister_invite", userId, "invite_minister", {
                email,
                entity_id: entityId,
                entity_name: entityName
            });

        } catch (e) {
            console.error("Minister invite failed:", e);
            app._showInviteStatus("حدث خطأ غير متوقع: " + e.message, "error");
            submitBtn.disabled = false;
        }
    },

    _showInviteStatus: (msg, type) => {
        const el = document.getElementById("im-status-msg");
        if (!el) return;
        el.style.display = "block";
        el.innerHTML = msg;

        // Reset
        el.style.background = "";
        el.style.color = "";
        el.style.borderRight = "";

        if (type === "error") {
            el.style.background = "#fee2e2";
            el.style.color = "#991b1b";
            el.style.borderRight = "3px solid #dc2626";
        } else if (type === "success") {
            el.style.background = "#ecfdf5";
            el.style.color = "#065f46";
            el.style.borderRight = "3px solid #10b981";
        } else if (type === "loading") {
            el.style.background = "#eff6ff";
            el.style.color = "#1e40af";
            el.style.borderRight = "3px solid #2563eb";
        }
    },

    openNotifications: () => {
        currentView = "notifications";
        setActiveViewButton("notifications");
        renderAll();
    },

    markNotificationRead: (id) => {
        const notification = (store.notifications || []).find((item) => item.id === id);
        if (!notification || notification.status !== "unread") return;

        const nowIso = new Date().toISOString();
        notification.status = "read";
        notification.readAt = nowIso;
        notification.updatedAt = nowIso;
        queueAuditEvent("notification", id, "mark_read", {
            kind: notification.kind || "system"
        });
        saveData();
    },

    markAllNotificationsRead: () => {
        let changed = false;
        const nowIso = new Date().toISOString();

        (store.notifications || []).forEach((notification) => {
            if (!notification || notification.status !== "unread") return;
            notification.status = "read";
            notification.readAt = nowIso;
            notification.updatedAt = nowIso;
            changed = true;
        });

        if (!changed) return;
        queueAuditEvent("notification", "bulk", "mark_all_read", {});
        saveData();
    },

    dismissNotification: (id) => {
        const notification = (store.notifications || []).find((item) => item.id === id);
        if (!notification) return;

        notification.status = "dismissed";
        notification.updatedAt = new Date().toISOString();
        queueAuditEvent("notification", id, "dismiss", {
            kind: notification.kind || "system"
        });
        saveData();
    },

    setFilter: (type, value) => {
        if (type === "entity") {
            currentFilter.entityId = value;
            currentFilter.partnerId = null;
            currentFilter.sectorKey = null;
        } else if (type === "partner") {
            currentFilter.partnerId = value;
            currentFilter.entityId = null;
            currentFilter.sectorKey = null;
        } else if (type === "sector") {
            // Toggle: clicking the same sector again clears the filter
            currentFilter.sectorKey = currentFilter.sectorKey === value ? null : value;
        }

        currentView = "all-tasks";
        setActiveViewButton("all-tasks");
        renderAll();
    },

    clearFilter: () => {
        clearFilter();
    },

    clearSingleFilter: (key) => {
        if (Object.prototype.hasOwnProperty.call(currentFilter, key)) {
            currentFilter[key] = null;
        }
        renderAll();
    },

    viewEntityDossier: (entityId) => {
        currentView = "entity-dossier";
        currentFilter.entityId = entityId;
        currentFilter.partnerId = null;
        currentFilter.sectorKey = null;
        renderAll();
        // Scroll main content area to top so the dossier is visible
        const mainContent = document.querySelector(".main-content");
        if (mainContent) mainContent.scrollTo({ top: 0, behavior: "smooth" });
    },

    focusPartnerSector: (partnerId, sectorKey) => {
        currentFilter = {
            entityId: null,
            partnerId,
            sectorKey
        };
        currentView = "all-tasks";
        setActiveViewButton("all-tasks");
        renderAll();
    },

    setMatrixMode: (mode) => {
        if (!["capability", "assignment"].includes(mode)) return;
        currentMatrixMode = mode;
        renderViews();
    },

    assignPartnerToSector: (taskId, rawSectorKey, partnerId, preferredRole = "primary") => {
        if (!partnerId) return;

        const normalized = normalizeSectorTag(rawSectorKey) || {
            key: "general",
            label: getCanonicalSectorLabel("general")
        };
        ensureSectorExists(normalized.key, normalized.label);

        const role = preferredRole === "backup" ? "backup" : "primary";

        if (role === "primary") {
            upsertPrimaryAssignment(taskId, normalized.key, partnerId);
        } else {
            const duplicate = store.assignments.find(
                (assignment) =>
                    assignment.taskId === taskId &&
                    assignment.sectorKey === normalized.key &&
                    assignment.partnerId === partnerId &&
                    assignment.role === "backup" &&
                    assignment.status !== "inactive"
            );

            if (!duplicate) {
                store.assignments.push(createAssignment(taskId, normalized.key, partnerId, "backup"));
            }
        }

        const task = store.tasks.find((item) => item.id === taskId);
        if (task) {
            const sectorLabels = getTaskSectorKeys(task).map((key) => getSectorLabel(key));
            if (!sectorLabels.includes(normalized.label)) {
                task.tags = Array.isArray(task.tags) ? task.tags : [];
                task.tags.push(normalized.label);
            }
            task.updatedAt = new Date().toISOString();
        }

        syncTaskPrimaryPartnerField(taskId);
        saveData();
    },

    removeAssignment: (assignmentId) => {
        const assignment = store.assignments.find((item) => item.id === assignmentId);
        if (!assignment) return;

        store.assignments = store.assignments.filter((item) => item.id !== assignmentId);
        queueSoftDelete("assignments", assignment.id);
        queueAuditEvent("assignment", assignment.id, "delete", {
            taskId: assignment.taskId,
            partnerId: assignment.partnerId,
            sectorKey: assignment.sectorKey
        });
        syncTaskPrimaryPartnerField(assignment.taskId);
        saveData();
    },

    // Quick Status Change
    quickStatusChange: (taskId, newStatus) => {
        const task = store.tasks.find((t) => t.id === taskId);
        if (task && task.status !== newStatus) {
            task.status = newStatus;
            task.updatedAt = new Date().toISOString();
            saveData();
        }
    },

    // Drag & Drop
    drag: (event, id) => {
        event.dataTransfer.setData("text", id);
        event.target.classList.add("dragging");
    },

    allowDrop: (event) => {
        event.preventDefault();
    },

    drop: (event) => {
        event.preventDefault();
        const droppedElement = document.querySelector(".dragging");
        if (droppedElement) droppedElement.classList.remove("dragging");

        const id = event.dataTransfer.getData("text");
        const cardArea = event.target.closest(".kanban-cards");

        if (cardArea && id) {
            const newStatus = cardArea.getAttribute("data-status");
            const task = store.tasks.find((item) => item.id === id);
            if (task && task.status !== newStatus) {
                task.status = newStatus;
                task.updatedAt = new Date().toISOString();
                saveData();
            }
        }
    },

    // Task Modal
    currentChecklist: [],
    currentNotesEntries: [],

    openTaskModal: (taskId = null) => {
        document.getElementById("task-modal").classList.add("active");
        const form = document.getElementById("task-form");
        form.reset();
        app.currentChecklist = [];
        app.currentNotesEntries = [];
        app.currentTaskContactIds = [];

        if (taskId) {
            // Edit
            document.getElementById("modal-title").innerText = "تفاصيل العنصر";
            document.getElementById("btn-delete-task").style.display = "block";
            // Show publish button for owner/admin with Supabase connection OR if in Local Mode
            const publishBtn = document.getElementById("btn-publish-minister");
            if (publishBtn) {
                const canPublish = (typeof canInviteMembers === 'function' ? canInviteMembers() : false);
                publishBtn.style.display = (canPublish && supabaseSyncState.enabled) || app.isLocalMode() ? "" : "none";
            }
            const task = store.tasks.find((item) => item.id === taskId);

            document.getElementById("task-id").value = task.id;
            document.getElementById("task-title").value = task.title;
            document.getElementById("task-category").value = task.category;
            document.getElementById("task-status").value = task.status;
            document.getElementById("task-entity").value = task.entityId || "";
            document.getElementById("task-partner").value = task.partnerId || "";
            document.getElementById("task-due-date").value = task.dueDate || "";
            document.getElementById("task-follow-up").value = task.followUp || "";
            document.getElementById("task-owner").value = task.owner || "";
            document.getElementById("task-notes").value = task.notes || "";
            document.getElementById("task-tags").value = (task.tags || []).join(", ");
            document.getElementById("task-links").value = task.links || "";
            const expiryField = document.getElementById("task-expiry-date");
            if (expiryField) expiryField.value = task.expiryDate || "";
            app.currentChecklist = [...(task.checklist || [])];
            app.currentNotesEntries = JSON.parse(JSON.stringify(task.notesEntries || []));
            app.currentTaskContactIds = [...(task.contactIds || [])];
        } else {
            // New
            document.getElementById("modal-title").innerText = "إضافة عنصر جديد";
            document.getElementById("btn-delete-task").style.display = "none";
            const publishBtnNew = document.getElementById("btn-publish-minister");
            if (publishBtnNew) publishBtnNew.style.display = "none";
            document.getElementById("task-id").value = "";
            document.getElementById("task-status").value = "Now";
            document.getElementById("task-tags").value = "";
        }

        app.renderChecklistUI();
        app.renderNotesEntriesUI();
        app.populateContactSelect();
        app.renderContactChips();
        app.toggleAgreementFields();

        // Listen for category change to toggle agreement fields
        document.getElementById("task-category").onchange = app.toggleAgreementFields;
        // Refresh contact select when entity changes
        document.getElementById("task-entity").onchange = app.populateContactSelect;
    },

    toggleAgreementFields: () => {
        const cat = document.getElementById("task-category").value;
        const fields = document.getElementById("agreement-fields");
        if (fields) fields.style.display = cat === "Agreement" ? "flex" : "none";
    },

    // --- Notes Entries UI ---
    renderNotesEntriesUI: () => {
        const container = document.getElementById("task-notes-entries");
        if (!container) return;

        if (app.currentNotesEntries.length === 0) {
            container.innerHTML = '<p class="notes-empty-hint">لا توجد ملاحظات بعد. أضف ملاحظة جديدة.</p>';
            return;
        }

        container.innerHTML = app.currentNotesEntries
            .map(
                (note) => `
            <div class="note-entry" data-note-id="${note.id}">
                <div class="note-entry-header">
                    <span class="note-date">${new Date(note.updatedAt || note.createdAt).toLocaleDateString("ar-SA")}</span>
                    <div class="note-actions">
                        <button type="button" class="icon-btn" onclick="app.toggleNotePreview('${note.id}')" title="معاينة">
                            <i class="ph ph-eye"></i>
                        </button>
                        <button type="button" class="icon-btn" onclick="app.showNoteHistory('${note.id}')" title="سجل التعديلات">
                            <i class="ph ph-clock-counter-clockwise"></i>
                        </button>
                        <button type="button" class="icon-btn" onclick="app.removeNoteEntry('${note.id}')" title="حذف">
                            <i class="ph ph-trash"></i>
                        </button>
                    </div>
                </div>
                <textarea class="note-editor" id="note-editor-${note.id}" rows="4"
                    oninput="app.onNoteInput('${note.id}', this.value)">${escapeHtml(note.content)}</textarea>
                <div class="note-preview hidden" id="note-preview-${note.id}"></div>
            </div>
        `
            )
            .join("");
    },

    addNoteEntry: () => {
        app.currentNotesEntries.push(createNoteEntry());
        app.renderNotesEntriesUI();
        // Focus the new textarea
        const lastNote = app.currentNotesEntries[app.currentNotesEntries.length - 1];
        setTimeout(() => {
            const el = document.getElementById("note-editor-" + lastNote.id);
            if (el) el.focus();
        }, 50);
    },

    removeNoteEntry: (noteId) => {
        app.currentNotesEntries = app.currentNotesEntries.filter((n) => n.id !== noteId);
        app.renderNotesEntriesUI();
    },

    onNoteInput: (noteId, value) => {
        const note = app.currentNotesEntries.find((n) => n.id === noteId);
        if (note) note.content = value;
    },

    toggleNotePreview: (noteId) => {
        const editor = document.getElementById("note-editor-" + noteId);
        const preview = document.getElementById("note-preview-" + noteId);
        if (!editor || !preview) return;

        if (preview.classList.contains("hidden")) {
            const note = app.currentNotesEntries.find((n) => n.id === noteId);
            preview.innerHTML = renderMarkdown(note ? note.content : "");
            preview.classList.remove("hidden");
            editor.classList.add("hidden");
        } else {
            preview.classList.add("hidden");
            editor.classList.remove("hidden");
        }
    },

    showNoteHistory: (noteId) => {
        const note = app.currentNotesEntries.find((n) => n.id === noteId);
        if (!note || !note.history || note.history.length === 0) {
            alert("لا يوجد سجل تعديلات لهذه الملاحظة.");
            return;
        }
        const modal = document.getElementById("simple-modal");
        document.getElementById("simple-modal-title").innerText = "سجل التعديلات";
        document.getElementById("simple-modal-type").value = "history";
        modal.querySelector(".modal-body").innerHTML =
            '<div class="note-history-list">' +
            note.history
                .slice()
                .reverse()
                .map(
                    (h) =>
                        '<div class="history-entry"><small>' +
                        new Date(h.timestamp).toLocaleString("ar-SA") +
                        "</small><pre>" +
                        escapeHtml(h.previousContent) +
                        "</pre></div>"
                )
                .join("") +
            "</div>";
        modal.querySelector(".modal-footer").innerHTML =
            '<button class="btn secondary close-simple-modal" onclick="document.getElementById(\'simple-modal\').classList.remove(\'active\')">إغلاق</button>';
        modal.classList.add("active");
    },

    saveTask: () => {
        const title = document.getElementById("task-title").value;
        if (!title) return alert("يرجى إدخال العنوان");

        // Data quality guardrails — soft warnings (non-blocking)
        const warnings = [];
        const category = document.getElementById("task-category").value;
        const owner = document.getElementById("task-owner").value;
        const dueDate = document.getElementById("task-due-date").value;
        const entityId = document.getElementById("task-entity").value;
        if (!owner) warnings.push("لا يوجد مسؤول محدد");
        if (!dueDate) warnings.push("لا يوجد تاريخ استحقاق");
        if (!entityId) warnings.push("لا توجد جهة مرتبطة");
        if (category === "Agreement" && !(document.getElementById("task-expiry-date") || {}).value) {
            warnings.push("اتفاقية بدون تاريخ انتهاء");
        }
        if (warnings.length > 0) {
            app._showWarningToast(warnings.join(" · "));
        }

        const id = document.getElementById("task-id").value || generateId("tsk");
        const tags = document
            .getElementById("task-tags")
            .value.split(",")
            .map((item) => item.trim())
            .filter(Boolean);

        // Commit notes history: compare with stored version
        const existingTask = store.tasks.find((t) => t.id === id);
        const existingNotesMap = new Map();
        if (existingTask && existingTask.notesEntries) {
            existingTask.notesEntries.forEach((n) => existingNotesMap.set(n.id, n.content));
        }
        app.currentNotesEntries.forEach((note) => {
            const oldContent = existingNotesMap.get(note.id);
            if (oldContent !== undefined && oldContent !== note.content) {
                if (!Array.isArray(note.history)) note.history = [];
                note.history.push({ timestamp: new Date().toISOString(), previousContent: oldContent });
            }
            note.updatedAt = new Date().toISOString();
        });

        // Legacy notes field = concatenation of all note entries
        const legacyNotes = app.currentNotesEntries.map((n) => n.content).join("\n\n---\n\n");

        const followUp = document.getElementById("task-follow-up").value;

        const newTask = {
            id,
            title,
            category: document.getElementById("task-category").value,
            status: document.getElementById("task-status").value,
            entityId: document.getElementById("task-entity").value,
            partnerId: document.getElementById("task-partner").value,
            dueDate: document.getElementById("task-due-date").value,
            followUp: followUp || getDefaultFollowUpDate(),
            owner: document.getElementById("task-owner").value,
            notes: legacyNotes,
            notesEntries: app.currentNotesEntries,
            tags,
            links: document.getElementById("task-links").value,
            checklist: app.currentChecklist,
            expiryDate: (document.getElementById("task-expiry-date") ? document.getElementById("task-expiry-date").value : "") || (existingTask ? existingTask.expiryDate || "" : ""),
            linkedTaskIds: existingTask ? existingTask.linkedTaskIds || [] : [],
            templateType: existingTask ? existingTask.templateType || "" : "",
            contactIds: [...app.currentTaskContactIds],
            updatedAt: new Date().toISOString()
        };

        getSectorKeysFromTags(tags, { includeGeneral: true, register: true });

        const existingIndex = store.tasks.findIndex((task) => task.id === id);
        const taskAction = existingIndex > -1 ? "update" : "create";
        if (existingIndex > -1) {
            store.tasks[existingIndex] = { ...store.tasks[existingIndex], ...newTask };
        } else {
            newTask.createdAt = new Date().toISOString();
            store.tasks.push(newTask);
        }

        // Keep legacy partner selection synced with primary assignments for each task sector.
        if (newTask.partnerId) {
            const requiredSectors = getSectorKeysFromTags(newTask.tags, {
                includeGeneral: true,
                register: true
            });

            requiredSectors.forEach((sectorKey) => {
                upsertPrimaryAssignment(newTask.id, sectorKey, newTask.partnerId);
            });
        }

        syncTaskPrimaryPartnerField(newTask.id);
        queueAuditEvent("task", newTask.id, taskAction, {
            title: newTask.title || "",
            status: newTask.status || "",
            category: newTask.category || ""
        });

        document.getElementById("task-modal").classList.remove("active");
        saveData();
    },

    _undoState: null,
    _undoTimer: null,

    deleteCurrentTask: () => {
        const id = document.getElementById("task-id").value;
        const task = store.tasks.find((t) => t.id === id);
        if (!task) return;
        const removedAssignments = store.assignments.filter((a) => a.taskId === id);
        store.tasks = store.tasks.filter((t) => t.id !== id);
        store.assignments = store.assignments.filter((a) => a.taskId !== id);
        queueSoftDelete("tasks", id);
        removedAssignments.forEach((assignment) => queueSoftDelete("assignments", assignment.id));
        queueAuditEvent("task", id, "delete", {
            title: task.title || "",
            status: task.status || ""
        });
        document.getElementById("task-modal").classList.remove("active");
        saveData();

        // Show undo toast
        app._undoState = { task, assignments: removedAssignments };
        const toast = document.getElementById("undo-toast");
        document.getElementById("undo-toast-msg").textContent = "تم حذف: " + (task.title || "مهمة");
        toast.classList.remove("hidden");
        clearTimeout(app._undoTimer);
        app._undoTimer = setTimeout(() => {
            toast.classList.add("hidden");
            app._undoState = null;
        }, 6000);
    },

    undoDelete: () => {
        if (!app._undoState) return;
        store.tasks.push(app._undoState.task);
        app._undoState.assignments.forEach((a) => store.assignments.push(a));

        store.pendingDeletes.tasks = (store.pendingDeletes.tasks || []).filter(
            (taskId) => taskId !== app._undoState.task.id
        );
        const restoredAssignmentIds = new Set(app._undoState.assignments.map((assignment) => assignment.id));
        store.pendingDeletes.assignments = (store.pendingDeletes.assignments || []).filter(
            (assignmentId) => !restoredAssignmentIds.has(assignmentId)
        );
        queueAuditEvent("task", app._undoState.task.id, "undo_delete", {
            title: app._undoState.task.title || ""
        });

        app._undoState = null;
        clearTimeout(app._undoTimer);
        document.getElementById("undo-toast").classList.add("hidden");
        saveData();
    },

    // Warning toast (non-blocking, auto-dismiss)
    _warningTimer: null,
    _showWarningToast: (msg) => {
        clearTimeout(app._warningTimer);
        const toast = document.getElementById("undo-toast");
        const msgEl = document.getElementById("undo-toast-msg");
        const btn = toast.querySelector("button");
        msgEl.textContent = "⚠ " + msg;
        if (btn) btn.style.display = "none";
        toast.classList.remove("hidden");
        toast.style.background = "var(--warning-bg, #fef3cd)";
        toast.style.borderColor = "var(--warning-border, #ffc107)";
        app._warningTimer = setTimeout(() => {
            toast.classList.add("hidden");
            toast.style.background = "";
            toast.style.borderColor = "";
            if (btn) btn.style.display = "";
        }, 4000);
    },

    // Sidebar collapse
    toggleSidebar: () => {
        const sidebar = document.getElementById("sidebar");
        sidebar.classList.toggle("collapsed");
    },

    // Sortable list
    _listSortField: null,
    _listSortAsc: true,

    sortList: (field) => {
        if (app._listSortField === field) {
            app._listSortAsc = !app._listSortAsc;
        } else {
            app._listSortField = field;
            app._listSortAsc = true;
        }
        // Update sort indicators
        document.querySelectorAll(".data-table th.sortable").forEach((th) => {
            const icon = th.querySelector("i");
            if (th.dataset.sort === field) {
                icon.className = app._listSortAsc ? "ph ph-caret-up" : "ph ph-caret-down";
            } else {
                icon.className = "ph ph-caret-up-down";
            }
        });
        renderViews();
    },

    // --- Command Palette ---
    _cmdSelectedIndex: -1,
    _cmdResults: [],

    toggleCommandPalette: () => {
        const overlay = document.getElementById("cmd-palette");
        const input = document.getElementById("cmd-input");
        const isActive = overlay.classList.contains("active");
        if (isActive) {
            overlay.classList.remove("active");
            input.value = "";
            document.getElementById("cmd-results").innerHTML = "";
            app._cmdSelectedIndex = -1;
            app._cmdResults = [];
        } else {
            overlay.classList.add("active");
            input.value = "";
            input.focus();
            app._cmdSelectedIndex = -1;
            app._cmdResults = [];
            // Show default actions when opened
            app.renderCommandResults();
        }
    },

    renderCommandResults: () => {
        const input = document.getElementById("cmd-input");
        const container = document.getElementById("cmd-results");
        const query = (input.value || "").trim().toLowerCase();
        const results = [];

        // Action commands (always available, filtered by query)
        const actions = [
            { type: "action", icon: "ph-plus-circle", label: "مهمة جديدة", desc: "إنشاء مهمة جديدة", action: () => { app.openTaskModal(); } },
            { type: "action", icon: "ph-file-arrow-down", label: "تصدير سياق MD", desc: "تصدير حزمة سياق", action: () => { app.openExportModal(); } },
            { type: "action", icon: "ph-file-arrow-up", label: "تصدير JSON", desc: "نسخة احتياطية", action: () => { app.exportData(); } },
            { type: "action", icon: "ph-sun-dim", label: "تبديل الوضع", desc: "نهاري / ليلي", action: () => { app.toggleTheme(); } },
            { type: "action", icon: "ph-file-xls", label: "تصدير Excel — مهام", desc: "تصدير جميع المهام كجدول", action: () => { app.exportExcel(); } },
            { type: "action", icon: "ph-address-book", label: "تصدير Excel — جهات اتصال", desc: "تصدير جهات الاتصال كجدول", action: () => { app.exportContactsExcel(); } },
            { type: "action", icon: "ph-keyboard", label: "اختصارات لوحة المفاتيح", desc: "عرض الاختصارات", action: () => { document.getElementById("shortcuts-modal").classList.add("active"); } },
            { type: "action", icon: "ph-book-open", label: "قاعدة المعرفة", desc: "فتح قاعدة المعرفة", action: () => { app.setActiveView("knowledge-base"); } },
            { type: "action", icon: "ph-bell", label: "الإشعارات", desc: "فتح مركز الإشعارات", action: () => { app.openNotifications(); } },
        ];

        // If no query, show actions only
        if (!query) {
            actions.forEach(a => results.push(a));
        } else {
            // Search tasks
            store.tasks.forEach(task => {
                const title = (task.title || "").toLowerCase();
                const notes = (task.notes || "").toLowerCase();
                if (title.includes(query) || notes.includes(query)) {
                    const entity = store.entities.find(en => en.id === task.entityId);
                    results.push({
                        type: "task",
                        icon: "ph-check-square",
                        label: task.title,
                        desc: (entity ? entity.name + " · " : "") + (task.status || ""),
                        action: () => { app.openTaskModal(task.id); }
                    });
                }
            });

            // Search entities
            store.entities.forEach(entity => {
                if ((entity.name || "").toLowerCase().includes(query)) {
                    const taskCount = store.tasks.filter(t => t.entityId === entity.id).length;
                    results.push({
                        type: "entity",
                        icon: "ph-buildings",
                        label: entity.name,
                        desc: taskCount + " مهمة",
                        action: () => { app.filterByEntity(entity.id); }
                    });
                }
            });

            // Search partners
            store.partners.forEach(partner => {
                if ((partner.name || "").toLowerCase().includes(query)) {
                    results.push({
                        type: "partner",
                        icon: "ph-handshake",
                        label: partner.name,
                        desc: (partner.sectors || []).slice(0, 2).join("، ") || "شريك",
                        action: () => { app.filterByPartner(partner.id); }
                    });
                }
            });

            // Search contacts
            (store.contacts || []).forEach(contact => {
                const nameMatch = (contact.name || "").toLowerCase().includes(query);
                const roleMatch = (contact.role || "").toLowerCase().includes(query);
                if (nameMatch || roleMatch) {
                    const entity = store.entities.find(en => en.id === contact.entityId);
                    results.push({
                        type: "contact",
                        icon: "ph-user",
                        label: contact.name,
                        desc: (contact.role || "") + (entity ? " · " + entity.name : ""),
                        action: () => { app.openContactModal(contact.id); }
                    });
                }
            });

            // Search knowledge base
            (store.knowledgeBase || []).forEach(entry => {
                const titleMatch = (entry.title || "").toLowerCase().includes(query);
                const contentMatch = (entry.content || "").toLowerCase().includes(query);
                if (titleMatch || contentMatch) {
                    results.push({
                        type: "kb",
                        icon: "ph-book-bookmark",
                        label: entry.title,
                        desc: "قاعدة المعرفة",
                        action: () => { app.setActiveView("knowledge-base"); }
                    });
                }
            });

            // Filter matching actions too
            actions.forEach(a => {
                if (a.label.toLowerCase().includes(query) || a.desc.toLowerCase().includes(query)) {
                    results.push(a);
                }
            });
        }

        app._cmdResults = results;
        app._cmdSelectedIndex = results.length > 0 ? 0 : -1;

        if (results.length === 0 && query) {
            container.innerHTML = `<div class="cmd-empty">لا توجد نتائج لـ "${escapeHtml(query)}"</div>`;
            return;
        }

        container.innerHTML = results.map((r, i) => `
            <div class="cmd-result-item ${i === app._cmdSelectedIndex ? 'selected' : ''}" data-index="${i}" onclick="app.executeCommandResult(${i})" onmouseenter="app._cmdSelectedIndex=${i};app._highlightCmdResult()">
                <i class="ph ${r.icon}"></i>
                <div class="cmd-result-text">
                    <span class="cmd-result-label">${escapeHtml(r.label)}</span>
                    <span class="cmd-result-desc">${escapeHtml(r.desc)}</span>
                </div>
                <span class="cmd-result-type">${r.type === 'action' ? 'أمر' : r.type === 'task' ? 'مهمة' : r.type === 'entity' ? 'جهة' : r.type === 'partner' ? 'شريك' : r.type === 'contact' ? 'جهة اتصال' : 'معرفة'}</span>
            </div>
        `).join("");
    },

    _highlightCmdResult: () => {
        document.querySelectorAll(".cmd-result-item").forEach((el, i) => {
            el.classList.toggle("selected", i === app._cmdSelectedIndex);
        });
    },

    navigateCommandResults: (direction) => {
        if (app._cmdResults.length === 0) return;
        app._cmdSelectedIndex += direction;
        if (app._cmdSelectedIndex < 0) app._cmdSelectedIndex = app._cmdResults.length - 1;
        if (app._cmdSelectedIndex >= app._cmdResults.length) app._cmdSelectedIndex = 0;
        app._highlightCmdResult();
        // Scroll selected into view
        const selected = document.querySelector(".cmd-result-item.selected");
        if (selected) selected.scrollIntoView({ block: "nearest" });
    },

    executeCommandResult: (index) => {
        const idx = index !== undefined ? index : app._cmdSelectedIndex;
        const result = app._cmdResults[idx];
        if (!result) return;
        // Close palette first
        const overlay = document.getElementById("cmd-palette");
        overlay.classList.remove("active");
        document.getElementById("cmd-input").value = "";
        document.getElementById("cmd-results").innerHTML = "";
        app._cmdSelectedIndex = -1;
        app._cmdResults = [];
        // Execute the action
        result.action();
    },

    // Checklist Logic
    renderChecklistUI: () => {
        const container = document.getElementById("task-checklist");
        container.innerHTML = app.currentChecklist
            .map(
                (item, index) => `
            <div class="checklist-item ${item.done ? "done" : ""}">
                <input type="checkbox" ${item.done ? "checked" : ""} onchange="app.toggleCheck(${index})">
                <span style="flex:1">${escapeHtml(item.text)}</span>
                <button type="button" class="btn-remove-check" onclick="app.removeCheck(${index})"><i class="ph ph-trash"></i></button>
            </div>
        `
            )
            .join("");
    },

    addChecklistItem: () => {
        const input = document.getElementById("new-checklist-item");
        if (input.value) {
            app.currentChecklist.push({ text: input.value, done: false });
            input.value = "";
            app.renderChecklistUI();
        }
    },

    toggleCheck: (index) => {
        app.currentChecklist[index].done = !app.currentChecklist[index].done;
        app.renderChecklistUI();
    },

    removeCheck: (index) => {
        app.currentChecklist.splice(index, 1);
        app.renderChecklistUI();
    },

    // Simple Modals (Entities / Partners)
    closeSimpleModal: () => {
        document.getElementById("simple-modal").classList.remove("active");
        resetSimpleModalDefaults();
    },

    openEntityModal: (entityId = null) => {
        resetSimpleModalDefaults();
        const modal = document.getElementById("simple-modal");
        const entity = entityId ? store.entities.find((item) => item.id === entityId) : null;
        const footer = modal.querySelector(".modal-footer");

        document.getElementById("simple-modal").classList.add("active");
        document.getElementById("simple-modal-title").innerText = entity ? "تعديل الجهة / الوزارة" : "إضافة وزارة / جهة جديدة";
        document.getElementById("simple-modal-type").value = "entity";
        document.getElementById("simple-modal-edit-id").value = entity ? entity.id : "";
        document.getElementById("simple-modal-name").value = entity ? entity.name : "";
        document.getElementById("simple-modal-tags").value = entity ? (entity.tags || []).join(", ") : "";

        footer.innerHTML = `
            ${entity ? `<button class="btn danger" onclick="app.deleteEntity('${entity.id}')">حذف</button>` : ""}
            <div class="spacer"></div>
            <button class="btn secondary" onclick="app.closeSimpleModal()">إلغاء</button>
            <button class="btn primary" onclick="app.saveSimpleModal()">حفظ</button>
        `;
    },

    openPartnerModal: (partnerId = null) => {
        resetSimpleModalDefaults();
        const modal = document.getElementById("simple-modal");
        const partner = partnerId ? store.partners.find((item) => item.id === partnerId) : null;
        const footer = modal.querySelector(".modal-footer");

        document.getElementById("simple-modal").classList.add("active");
        document.getElementById("simple-modal-title").innerText = partner ? "تعديل الشريك / الشركة" : "إضافة شريك / شركة جديدة";
        document.getElementById("simple-modal-type").value = "partner";
        document.getElementById("simple-modal-edit-id").value = partner ? partner.id : "";
        document.getElementById("simple-modal-name").value = partner ? partner.name : "";
        document.getElementById("simple-modal-tags").value = partner ? (partner.tags || []).join(", ") : "";

        footer.innerHTML = `
            ${partner ? `<button class="btn danger" onclick="app.deletePartner('${partner.id}')">حذف</button>` : ""}
            <div class="spacer"></div>
            <button class="btn secondary" onclick="app.closeSimpleModal()">إلغاء</button>
            <button class="btn primary" onclick="app.saveSimpleModal()">حفظ</button>
        `;
    },

    saveSimpleModal: () => {
        const value = document.getElementById("simple-modal-name").value.trim();
        const type = document.getElementById("simple-modal-type").value;
        const editId = document.getElementById("simple-modal-edit-id").value.trim();
        const tagsRaw = document.getElementById("simple-modal-tags").value;
        const tags = tagsRaw
            .split(",")
            .map((item) => item.trim())
            .filter(Boolean);

        if (!value) return;

        if (type === "entity") {
            if (editId) {
                const idx = store.entities.findIndex((item) => item.id === editId);
                if (idx > -1) {
                    store.entities[idx] = {
                        ...store.entities[idx],
                        name: value,
                        tags,
                        updatedAt: new Date().toISOString()
                    };
                    queueAuditEvent("entity", editId, "update", { name: value });
                }
            } else {
                const entity = { id: generateId("ent"), name: value, tags };
                store.entities.push(entity);
                queueAuditEvent("entity", entity.id, "create", { name: value });
            }
        } else {
            if (editId) {
                const idx = store.partners.findIndex((item) => item.id === editId);
                if (idx > -1) {
                    store.partners[idx] = {
                        ...store.partners[idx],
                        name: value,
                        tags,
                        updatedAt: new Date().toISOString()
                    };
                    queueAuditEvent("partner", editId, "update", { name: value });
                }
            } else {
                const partner = { id: generateId("prt"), name: value, tags };
                store.partners.push(partner);
                queueAuditEvent("partner", partner.id, "create", { name: value });
            }
            getSectorKeysFromTags(tags, { includeGeneral: false, register: true });
        }

        document.getElementById("simple-modal-edit-id").value = "";
        app.closeSimpleModal();
        saveData();
    },

    deleteEntity: (entityId) => {
        const entity = store.entities.find((item) => item.id === entityId);
        if (!entity) return;

        const linkedTasks = store.tasks.filter((task) => task.entityId === entityId);
        const linkedContacts = (store.contacts || []).filter((contact) => contact.entityId === entityId);
        const warning = linkedTasks.length > 0 || linkedContacts.length > 0
            ? `\n\nهذه الجهة مرتبطة بـ ${linkedTasks.length} مهمة و ${linkedContacts.length} جهة اتصال. سيتم فك الربط تلقائياً.`
            : "";

        if (!confirm(`تأكيد حذف الجهة "${entity.name}"؟${warning}`)) return;

        const nowIso = new Date().toISOString();
        linkedTasks.forEach((task) => {
            task.entityId = "";
            task.updatedAt = nowIso;
        });
        linkedContacts.forEach((contact) => {
            contact.entityId = "";
            contact.updatedAt = nowIso;
        });

        store.entities = store.entities.filter((item) => item.id !== entityId);
        queueSoftDelete("entities", entityId);
        queueAuditEvent("entity", entityId, "delete", {
            name: entity.name || "",
            detachedTasks: linkedTasks.length,
            detachedContacts: linkedContacts.length
        });

        if (currentFilter.entityId === entityId) {
            currentFilter.entityId = null;
        }

        app.closeSimpleModal();
        saveData();
    },

    deletePartner: (partnerId) => {
        const partner = store.partners.find((item) => item.id === partnerId);
        if (!partner) return;

        const directTasks = store.tasks.filter((task) => task.partnerId === partnerId);
        const linkedAssignments = store.assignments.filter((assignment) => assignment.partnerId === partnerId);
        const impactedTaskIds = Array.from(new Set([
            ...directTasks.map((task) => task.id),
            ...linkedAssignments.map((assignment) => assignment.taskId)
        ]));
        const warning = impactedTaskIds.length > 0
            ? `\n\nهذا الشريك مرتبط بـ ${impactedTaskIds.length} مهمة و ${linkedAssignments.length} إسناد. سيتم فك الربط تلقائياً.`
            : "";

        if (!confirm(`تأكيد حذف الشريك "${partner.name}"؟${warning}`)) return;

        const nowIso = new Date().toISOString();
        directTasks.forEach((task) => {
            task.partnerId = "";
            task.updatedAt = nowIso;
        });

        linkedAssignments.forEach((assignment) => {
            queueSoftDelete("assignments", assignment.id);
        });
        store.assignments = store.assignments.filter((assignment) => assignment.partnerId !== partnerId);

        impactedTaskIds.forEach((taskId) => {
            syncTaskPrimaryPartnerField(taskId);
            const task = store.tasks.find((item) => item.id === taskId);
            if (task) task.updatedAt = nowIso;
        });

        store.partners = store.partners.filter((item) => item.id !== partnerId);
        queueSoftDelete("partners", partnerId);
        queueAuditEvent("partner", partnerId, "delete", {
            name: partner.name || "",
            impactedTasks: impactedTaskIds.length,
            removedAssignments: linkedAssignments.length
        });

        if (currentFilter.partnerId === partnerId) {
            currentFilter.partnerId = null;
        }

        app.closeSimpleModal();
        saveData();
    },

    // --- Contacts ---
    currentTaskContactIds: [],

    openContactModal: (contactId = null, preferredEntityId = "") => {
        const modal = document.getElementById("simple-modal");
        cacheSimpleModalDefaults();
        const contact = contactId ? store.contacts.find((c) => c.id === contactId) : null;
        const defaultEntityId = contact
            ? contact.entityId || ""
            : preferredEntityId || document.getElementById("task-entity")?.value || currentFilter.entityId || "";
        document.getElementById("simple-modal-title").innerText = contact ? "تعديل جهة اتصال" : "إضافة جهة اتصال";
        document.getElementById("simple-modal-type").value = "contact";
        modal.querySelector(".modal-body").innerHTML = `
            <input type="hidden" id="contact-edit-id" value="${contact ? contact.id : ""}">
            <div class="form-group">
                <label>الاسم</label>
                <input type="text" id="contact-name" value="${escapeHtml(contact ? contact.name : "")}" required>
            </div>
            <div class="form-group">
                <label>الدور / المسمى الوظيفي</label>
                <input type="text" id="contact-role" value="${escapeHtml(contact ? contact.role : "")}" placeholder="مدير مشروع، مدير تقنية...">
            </div>
            <div class="form-group">
                <label>الجهة</label>
                <select id="contact-entity">
                    <option value="">— لا يوجد —</option>
                    ${store.entities.map((e) => `<option value="${e.id}" ${defaultEntityId === e.id ? "selected" : ""}>${escapeHtml(e.name)}</option>`).join("")}
                </select>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label>الهاتف</label>
                    <input type="text" id="contact-phone" value="${escapeHtml(contact ? contact.phone : "")}" dir="ltr">
                </div>
                <div class="form-group">
                    <label>البريد الإلكتروني</label>
                    <input type="email" id="contact-email" value="${escapeHtml(contact ? contact.email : "")}" dir="ltr">
                </div>
            </div>
            <div class="form-group">
                <label>ملاحظات</label>
                <textarea id="contact-notes" rows="2">${escapeHtml(contact ? contact.notes : "")}</textarea>
            </div>
        `;
        modal.querySelector(".modal-footer").innerHTML = `
            ${contact ? `<button class="btn danger" onclick="app.deleteContact('${contact.id}')">حذف</button>` : ""}
            <div class="spacer"></div>
            <button class="btn secondary" onclick="app.closeContactModal()">إلغاء</button>
            <button class="btn primary" onclick="app.saveContact()">حفظ</button>
        `;
        modal.classList.add("active");
    },

    closeContactModal: () => {
        document.getElementById("simple-modal").classList.remove("active");
        resetSimpleModalDefaults();
    },

    saveContact: () => {
        const name = document.getElementById("contact-name").value.trim();
        if (!name) return alert("يرجى إدخال الاسم");
        const editId = document.getElementById("contact-edit-id").value;

        // Data quality: duplicate email check
        const email = document.getElementById("contact-email").value.trim();
        if (email) {
            const duplicate = store.contacts.find(
                (c) => c.email && c.email.toLowerCase() === email.toLowerCase() && c.id !== editId
            );
            if (duplicate) {
                if (!confirm(`البريد "${email}" مستخدم بالفعل لجهة اتصال "${duplicate.name}". هل تريد المتابعة؟`)) return;
            }
        }

        // Data quality: warn if no role or entity
        const role = document.getElementById("contact-role").value.trim();
        const contactEntity = document.getElementById("contact-entity").value;
        const cWarnings = [];
        if (!role) cWarnings.push("لا يوجد منصب");
        if (!contactEntity) cWarnings.push("لا توجد جهة");
        if (!email && !document.getElementById("contact-phone").value.trim()) cWarnings.push("لا يوجد بيانات تواصل");
        if (cWarnings.length > 0) app._showWarningToast(cWarnings.join(" · "));

        const contactData = {
            name,
            role: document.getElementById("contact-role").value.trim(),
            entityId: document.getElementById("contact-entity").value,
            phone: document.getElementById("contact-phone").value.trim(),
            email: document.getElementById("contact-email").value.trim(),
            notes: document.getElementById("contact-notes").value.trim(),
            tags: [],
            updatedAt: new Date().toISOString()
        };
        if (editId) {
            const idx = store.contacts.findIndex((c) => c.id === editId);
            if (idx > -1) {
                store.contacts[idx] = { ...store.contacts[idx], ...contactData };
                queueAuditEvent("contact", editId, "update", {
                    name: contactData.name,
                    entityId: contactData.entityId || null
                });
            }
        } else {
            contactData.id = generateId("ctc");
            contactData.createdAt = new Date().toISOString();
            store.contacts.push(contactData);
            queueAuditEvent("contact", contactData.id, "create", {
                name: contactData.name,
                entityId: contactData.entityId || null
            });
            // Auto-add to current task if modal is open
            if (document.getElementById("task-modal").classList.contains("active")) {
                if (!app.currentTaskContactIds.includes(contactData.id)) {
                    app.currentTaskContactIds.push(contactData.id);
                }
            }
        }
        document.getElementById("simple-modal").classList.remove("active");
        resetSimpleModalDefaults();
        app.populateContactSelect();
        app.renderContactChips();
        saveData();
    },

    deleteContact: (id) => {
        store.contacts = store.contacts.filter((c) => c.id !== id);
        queueSoftDelete("contacts", id);
        queueAuditEvent("contact", id, "delete", {});
        // Remove from all tasks
        const nowIso = new Date().toISOString();
        store.tasks.forEach((t) => {
            if (Array.isArray(t.contactIds)) {
                const nextIds = t.contactIds.filter((cid) => cid !== id);
                if (nextIds.length !== t.contactIds.length) {
                    t.contactIds = nextIds;
                    t.updatedAt = nowIso;
                }
            }
        });
        app.currentTaskContactIds = app.currentTaskContactIds.filter((cid) => cid !== id);
        document.getElementById("simple-modal").classList.remove("active");
        resetSimpleModalDefaults();
        app.populateContactSelect();
        app.renderContactChips();
        saveData();
    },

    addContactToTask: () => {
        const sel = document.getElementById("task-contact-select");
        const id = sel.value;
        if (!id || app.currentTaskContactIds.includes(id)) return;
        app.currentTaskContactIds.push(id);
        app.renderContactChips();
        sel.value = "";
    },

    removeContactFromTask: (id) => {
        app.currentTaskContactIds = app.currentTaskContactIds.filter((cid) => cid !== id);
        app.renderContactChips();
    },

    populateContactSelect: () => {
        const sel = document.getElementById("task-contact-select");
        if (!sel) return;
        const entityId = document.getElementById("task-entity")?.value || "";
        // Show contacts for selected entity first, then others
        const sorted = [...store.contacts].sort((a, b) => {
            if (entityId && a.entityId === entityId && b.entityId !== entityId) return -1;
            if (entityId && b.entityId === entityId && a.entityId !== entityId) return 1;
            return a.name.localeCompare(b.name, "ar");
        });
        sel.innerHTML = '<option value="">— اختر جهة اتصال —</option>' +
            sorted.map((c) => {
                const entityName = c.entityId ? getEntityName(c.entityId) : "";
                const label = c.name + (c.role ? " (" + c.role + ")" : "") + (entityName ? " — " + entityName : "");
                return `<option value="${c.id}">${escapeHtml(label)}</option>`;
            }).join("");
    },

    renderContactChips: () => {
        const container = document.getElementById("task-contact-chips");
        if (!container) return;
        if (app.currentTaskContactIds.length === 0) {
            container.innerHTML = '<span class="notes-empty-hint">لا توجد جهات اتصال مرتبطة</span>';
            return;
        }
        container.innerHTML = app.currentTaskContactIds.map((id) => {
            const c = store.contacts.find((ct) => ct.id === id);
            if (!c) return "";
            return `<span class="contact-chip">
                <span class="contact-chip-name" onclick="app.openContactModal('${c.id}')" title="تعديل">${escapeHtml(c.name)}${c.role ? " — " + escapeHtml(c.role) : ""}</span>
                ${c.phone ? `<a href="tel:${escapeHtml(c.phone)}" class="contact-chip-action" onclick="event.stopPropagation()" title="${escapeHtml(c.phone)}"><i class="ph ph-phone"></i></a>` : ""}
                ${c.email ? `<a href="mailto:${escapeHtml(c.email)}" class="contact-chip-action" onclick="event.stopPropagation()" title="${escapeHtml(c.email)}"><i class="ph ph-envelope"></i></a>` : ""}
                <button type="button" class="contact-chip-remove" onclick="app.removeContactFromTask('${c.id}')"><i class="ph ph-x"></i></button>
            </span>`;
        }).join("");
    },

    // Templates
    createFromTemplate: (type) => {
        const task = buildTemplateTask(type);
        app.openTaskModal();
        document.getElementById("task-title").value = task.title;
        document.getElementById("task-category").value = task.category;
        if (task.entityId) document.getElementById("task-entity").value = task.entityId;
        document.getElementById("task-tags").value = (task.tags || []).join(", ");
        document.getElementById("task-follow-up").value = task.followUp || "";
        app.currentChecklist = [...task.checklist];
        app.renderChecklistUI();
    },

    // Entity Onboarding Pipeline
    startEngagement: () => {
        const entityId = currentFilter.entityId || "";
        if (!entityId) {
            alert("يرجى اختيار جهة أولاً من القائمة الجانبية.");
            return;
        }
        const entityName = getEntityName(entityId);
        if (!confirm("سيتم إنشاء حزمة ارتباط كاملة (NDA + MOU + تقييم فني + نطاق عمل) لـ " + entityName + ". متابعة؟")) {
            return;
        }
        const pipelineTypes = [
            { type: "nda", titleSuffix: entityName },
            { type: "mou", titleSuffix: entityName },
            { type: "assessment", titleSuffix: entityName },
            { type: "sow", titleSuffix: entityName }
        ];
        const linkedIds = [];
        const now = new Date().toISOString();
        pipelineTypes.forEach((tmpl) => {
            const task = buildTemplateTask(tmpl.type);
            task.id = generateId("tsk");
            task.title = task.title + tmpl.titleSuffix;
            task.entityId = entityId;
            task.createdAt = now;
            task.updatedAt = now;
            linkedIds.push(task.id);
            store.tasks.push(task);
        });
        // Cross-link
        linkedIds.forEach((id) => {
            const task = store.tasks.find((t) => t.id === id);
            if (task) task.linkedTaskIds = linkedIds.filter((lid) => lid !== id);
        });
        queueAuditEvent("engagement", entityId, "start_pipeline", {
            createdTasks: linkedIds.length
        });
        saveData();
        alert("تم إنشاء " + pipelineTypes.length + " مهام مرتبطة لـ " + entityName);
    },

    // --- Knowledge Base ---
    addKBEntry: () => {
        const entry = {
            id: generateId("kb"),
            title: "",
            content: "",
            tags: [],
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            history: []
        };
        store.knowledgeBase.push(entry);
        queueAuditEvent("knowledge_base", entry.id, "create", {
            title: entry.title || ""
        });
        saveData();
        app.openKBEditor(entry.id);
    },

    openKBEditor: (entryId) => {
        const entry = store.knowledgeBase.find((e) => e.id === entryId);
        if (!entry) return;
        const modal = document.getElementById("simple-modal");
        document.getElementById("simple-modal-title").innerText = "تحرير مستند المعرفة";
        document.getElementById("simple-modal-type").value = "kb";
        modal.querySelector(".modal-body").innerHTML = `
            <div class="form-group">
                <label>العنوان</label>
                <input type="text" id="kb-title" value="${escapeHtml(entry.title)}">
            </div>
            <div class="form-group">
                <label>المحتوى (Markdown)</label>
                <textarea id="kb-content" rows="10" class="note-editor">${escapeHtml(entry.content)}</textarea>
            </div>
            <div class="form-group">
                <label>الوسوم (Tags) — مفصولة بفاصلة</label>
                <input type="text" id="kb-tags" value="${escapeHtml((entry.tags || []).join(", "))}">
            </div>
            <input type="hidden" id="kb-entry-id" value="${entry.id}">
        `;
        modal.querySelector(".modal-footer").innerHTML = `
            <button class="btn danger" onclick="app.deleteKBEntry('${entry.id}')">حذف</button>
            <div class="spacer"></div>
            <button class="btn secondary" onclick="document.getElementById('simple-modal').classList.remove('active')">إلغاء</button>
            <button class="btn primary" onclick="app.saveKBEntry()">حفظ</button>
        `;
        modal.classList.add("active");
    },

    saveKBEntry: () => {
        const id = document.getElementById("kb-entry-id").value;
        const entry = store.knowledgeBase.find((e) => e.id === id);
        if (!entry) return;
        const newContent = document.getElementById("kb-content").value;
        if (entry.content && entry.content !== newContent) {
            entry.history.push({ timestamp: new Date().toISOString(), previousContent: entry.content });
        }
        entry.title = document.getElementById("kb-title").value;
        entry.content = newContent;
        entry.tags = document.getElementById("kb-tags").value.split(",").map((t) => t.trim()).filter(Boolean);
        entry.updatedAt = new Date().toISOString();
        queueAuditEvent("knowledge_base", entry.id, "update", {
            title: entry.title || ""
        });
        document.getElementById("simple-modal").classList.remove("active");
        saveData();
    },

    deleteKBEntry: (id) => {
        store.knowledgeBase = store.knowledgeBase.filter((e) => e.id !== id);
        queueSoftDelete("knowledge_base", id);
        queueAuditEvent("knowledge_base", id, "delete", {});
        document.getElementById("simple-modal").classList.remove("active");
        saveData();
    },

    // --- Smart Context Pack Export ---
    openExportModal: () => {
        const modal = document.getElementById("export-modal");
        const entitySelect = document.getElementById("export-entity-select");
        const profileSelect = document.getElementById("export-profile");
        entitySelect.innerHTML = store.entities.map((e) => `<option value="${e.id}">${escapeHtml(e.name)}</option>`).join("");
        if (profileSelect) {
            profileSelect.value = normalizeExportProfile(store.settings?.exportProfile || "internal");
        }
        // Pre-select current filtered entity
        if (currentFilter.entityId) {
            document.getElementById("export-scope").value = "entity";
            entitySelect.value = currentFilter.entityId;
            document.getElementById("export-entity-group").style.display = "block";
        } else {
            document.getElementById("export-scope").value = "all";
            document.getElementById("export-entity-group").style.display = "none";
        }
        document.getElementById("export-scope").onchange = () => {
            const scope = document.getElementById("export-scope").value;
            document.getElementById("export-entity-group").style.display = scope === "entity" ? "block" : "none";
            app.updateExportPreview();
        };
        document.getElementById("export-depth").onchange = () => app.updateExportPreview();
        document.getElementById("export-entity-select").onchange = () => app.updateExportPreview();
        if (profileSelect) {
            profileSelect.onchange = () => app.updateExportPreview();
        }
        app.updateExportPreview();
        modal.classList.add("active");
    },

    updateExportPreview: () => {
        const scope = document.getElementById("export-scope").value;
        const depth = document.getElementById("export-depth").value;
        const profile = normalizeExportProfile(document.getElementById("export-profile")?.value || "internal");
        const stats = app.getExportStats(scope, profile);
        const profileMeta = getExportProfileMeta(profile);
        const container = document.getElementById("export-preview-stats");
        const lastExport = store.settings.lastExportTimestamp;
        const lastStr = lastExport ? new Date(lastExport).toLocaleDateString("ar-SA") + " " + new Date(lastExport).toLocaleTimeString("ar-SA") : "لم يتم التصدير من قبل";
        container.innerHTML = `
            <div class="export-stat-row"><span>ملف التصدير:</span> <strong>${profileMeta.label}</strong></div>
            <div class="export-stat-row"><span>الجهات:</span> <strong>${stats.entities}</strong></div>
            <div class="export-stat-row"><span>المهام:</span> <strong>${stats.tasks}</strong></div>
            <div class="export-stat-row"><span>منشور للوزير:</span> <strong>${stats.ministerPublished}</strong></div>
            <div class="export-stat-row"><span>مهام حرجة:</span> <strong>${stats.urgentTasks}</strong></div>
            <div class="export-stat-row"><span>منشور متأخر:</span> <strong>${stats.stalePublished}</strong></div>
            <div class="export-stat-row"><span>الشركاء:</span> <strong>${stats.partners}</strong></div>
            <div class="export-stat-row"><span>جهات الاتصال:</span> <strong>${stats.contacts}</strong></div>
            <div class="export-stat-row"><span>العمق:</span> <strong>${{ briefing: "ملخص", working: "متوسط", full: "كامل" }[depth]}</strong></div>
            <div class="export-stat-row" style="color:var(--text-muted);font-size:0.8rem"><span>آخر تصدير:</span> ${lastStr}</div>
        `;
    },

    getExportStats: (scope, profile = "internal") => {
        const entityId = document.getElementById("export-entity-select")?.value;
        const scoped = getProfiledExportData(scope, entityId, profile);
        const urgentTasks = scoped.tasks.filter((task) => {
            const urgency = getTaskUrgencyMeta(task);
            return urgency?.level === "overdue" || urgency?.level === "urgent";
        }).length;
        const stalePublished = scoped.tasks.filter((task) => {
            const sync = getMinisterPublishSyncMeta(task);
            return !!sync?.stale;
        }).length;
        return {
            entities: scoped.entities.length,
            tasks: scoped.tasks.length,
            ministerPublished: scoped.tasks.filter((task) => task.publishedToMinister).length,
            urgentTasks,
            stalePublished,
            partners: scoped.partners.length,
            contacts: scoped.contacts.length
        };
    },

    executeExport: () => {
        const scope = document.getElementById("export-scope").value;
        const depth = document.getElementById("export-depth").value;
        const entityId = document.getElementById("export-entity-select")?.value;
        const profile = normalizeExportProfile(document.getElementById("export-profile")?.value || "internal");

        if (scope === "entity" && !entityId) {
            alert("يرجى اختيار جهة قبل التصدير بنطاق (جهة محددة).");
            return;
        }

        const md = app.buildContextPack(scope, depth, entityId, profile);

        const today = new Date().toISOString().split("T")[0];
        const scopeLabel = { all: "all", entity: entityId ? getEntityName(entityId).replace(/\s/g, "-") : "entity", active: "active", diff: "changes" }[scope] || "export";
        const filename = `context-${scopeLabel}-${profile}-${depth}-${today}.md`;

        const blob = new Blob([md], { type: "text/markdown;charset=utf-8" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);

        // Update lastExportTimestamp
        store.settings.lastExportTimestamp = new Date().toISOString();
        store.settings.exportProfile = profile;
        saveData();

        document.getElementById("export-modal").classList.remove("active");
    },

    buildContextPack: (scope, depth, entityId, profile = "internal") => {
        const lines = [];
        const today = new Date().toISOString().split("T")[0];
        const scoped = getProfiledExportData(scope, entityId, profile);
        const profileMeta = getExportProfileMeta(profile);
        const isMinisterSafe = scoped.redacted === true;
        const {
            tasks,
            entities,
            contacts,
            partners,
            knowledgeBase,
            includeKB,
            lastExport
        } = scoped;
        const contactsById = new Map(contacts.map((contact) => [contact.id, contact]));

        // --- YAML Frontmatter ---
        lines.push("---");
        lines.push("export_type: " + toYamlString(scope));
        lines.push("depth: " + toYamlString(depth));
        lines.push("export_profile: " + toYamlString(profileMeta.id));
        lines.push("date: " + toYamlString(today));
        if (scope === "entity" && entityId) lines.push("entity: " + toYamlString(getEntityName(entityId) || entityId));
        if (scope === "diff" && lastExport) lines.push("changes_since: " + toYamlString(lastExport.split("T")[0]));
        lines.push("entities: " + entities.length);
        lines.push("tasks: " + tasks.length);
        lines.push("partners: " + partners.length);
        lines.push("contacts: " + contacts.length);
        lines.push("---");
        lines.push("");

        // --- Auto-Summary (always included) ---
        const overdue = tasks.filter((t) => t.dueDate && t.dueDate < today && t.status !== "Done");
        const expiringSoon = tasks.filter((t) => t.category === "Agreement" && t.expiryDate && t.expiryDate >= today && t.expiryDate <= new Date(Date.now() + 30 * 86400000).toISOString().split("T")[0]);
        const publishedToMinister = tasks.filter((task) => task.publishedToMinister);
        const stalePublished = publishedToMinister.filter((task) => {
            const sync = getMinisterPublishSyncMeta(task, today);
            return !!sync?.stale;
        });
        const ministerRiskItems = publishedToMinister.filter((task) => {
            const urgency = getTaskUrgencyMeta(task, today);
            const staleSync = getMinisterPublishSyncMeta(task, today);
            return (
                urgency?.level === "overdue" ||
                urgency?.level === "urgent" ||
                urgency?.level === "soon" ||
                staleSync?.stale
            );
        });
        const byStatus = {};
        tasks.forEach((t) => { byStatus[t.status] = (byStatus[t.status] || 0) + 1; });
        const statusLine = Object.entries(byStatus).map(([s, c]) => s + ": " + c).join(" | ");

        lines.push("# " + (scope === "diff" ? "Changes Since Last Export" : "Project Context Pack"));
        lines.push("");
        if (isMinisterSafe) {
            lines.push("> Redacted profile: internal contacts, private notes, and non-published work are excluded.");
            lines.push("");
        }
        lines.push("## Executive Summary");
        lines.push("");
        lines.push("| Metric | Value |");
        lines.push("|--------|-------|");
        lines.push("| Export Profile | " + profileMeta.label + " |");
        lines.push("| Entities | " + entities.length + " |");
        lines.push("| Tasks | " + tasks.length + " (" + statusLine + ") |");
        lines.push("| Overdue | " + overdue.length + (overdue.length > 0 ? " ⚠" : "") + " |");
        lines.push("| Published To Minister | " + publishedToMinister.length + " |");
        lines.push("| Published Sync Stale | " + stalePublished.length + (stalePublished.length > 0 ? " ⚠" : "") + " |");
        lines.push("| Minister Items At Risk | " + ministerRiskItems.length + (ministerRiskItems.length > 0 ? " ⚠" : "") + " |");
        lines.push("| Agreements Expiring <30d | " + expiringSoon.length + " |");
        lines.push("| Partners | " + partners.length + " |");
        lines.push("| Contacts | " + contacts.length + " |");
        lines.push("");

        if (overdue.length > 0) {
            lines.push("**Overdue Items:**");
            overdue.forEach((t) => lines.push("- " + t.title + " (due: " + t.dueDate + ", entity: " + (getEntityName(t.entityId) || "-") + ")"));
            lines.push("");
        }

        if (expiringSoon.length > 0) {
            lines.push("**Expiring Agreements:**");
            expiringSoon.forEach((t) => lines.push("- " + t.title + " (expires: " + t.expiryDate + ")"));
            lines.push("");
        }

        if (publishedToMinister.length > 0) {
            lines.push("## Minister Dashboard Snapshot");
            lines.push("");
            lines.push("- Published Projects: " + publishedToMinister.length);
            lines.push("- Stale Publish Sync: " + stalePublished.length);
            lines.push("- At-Risk Published Projects: " + ministerRiskItems.length);
            lines.push("");
            publishedToMinister
                .map((task) => {
                    const urgency = getTaskUrgencyMeta(task, today);
                    const status = getCategoryStatusMeta(task);
                    const sync = getMinisterPublishSyncMeta(task, today);
                    return { task, urgency, status, sync };
                })
                .sort((a, b) => {
                    const rank = { overdue: 0, urgent: 1, soon: 2 };
                    const aRank = a.urgency ? (rank[a.urgency.level] ?? 99) : 99;
                    const bRank = b.urgency ? (rank[b.urgency.level] ?? 99) : 99;
                    return aRank - bRank;
                })
                .slice(0, 8)
                .forEach(({ task, urgency, status, sync }) => {
                    let line = "- " + task.title + " — " + status.label;
                    if (task.dueDate) line += " | due: " + task.dueDate;
                    if (urgency) line += " | " + urgency.label;
                    if (sync?.stale) line += " | publish sync stale";
                    lines.push(line);
                });
            lines.push("");
        }

        // Briefing depth stops here
        if (depth === "briefing") {
            // Just list entities and their task counts
            lines.push("## Entity Overview");
            lines.push("");
            entities.forEach((entity) => {
                const count = tasks.filter((t) => t.entityId === entity.id).length;
                const entityContacts = contacts.filter((c) => c.entityId === entity.id);
                lines.push("### " + entity.name + " (" + count + " tasks)");
                if (entityContacts.length > 0) {
                    lines.push("**Contacts:** " + entityContacts.map((c) => c.name + (c.role ? " (" + c.role + ")" : "")).join(", "));
                }
                lines.push("");
            });
            return lines.join("\n");
        }

        // --- Working + Full depth ---
        lines.push("## Entities");
        lines.push("");

        entities.forEach((entity) => {
            const entityTasks = tasks.filter((t) => t.entityId === entity.id);
            const entityContacts = contacts.filter((c) => c.entityId === entity.id);
            lines.push("### " + entity.name);
            lines.push("");

            // Contacts
            if (!isMinisterSafe && entityContacts.length > 0) {
                lines.push("**Contacts:**");
                entityContacts.forEach((c) => {
                    let contactLine = "- " + c.name;
                    if (c.role) contactLine += " — " + c.role;
                    if (c.phone) contactLine += " | " + c.phone;
                    if (c.email) contactLine += " | " + c.email;
                    if (c.notes) contactLine += " | _" + c.notes + "_";
                    lines.push(contactLine);
                });
                lines.push("");
            }

            // Entity notes (working: latest only; full: all)
            if (!isMinisterSafe && entity.notesEntries && entity.notesEntries.length > 0) {
                const notesToShow = depth === "full" ? entity.notesEntries : entity.notesEntries.slice(-2);
                notesToShow.forEach((note) => { lines.push(note.content); lines.push(""); });
            }

            if (entityTasks.length > 0) {
                lines.push("#### Tasks (" + entityTasks.length + ")");
                lines.push("");
                entityTasks.forEach((task) => {
                    const taskStatusMeta = getCategoryStatusMeta(task);
                    const taskChecklistMeta = getChecklistProgress(task);
                    lines.push("##### " + task.title);
                    lines.push("- **Status**: " + taskStatusMeta.label + " | **Category**: " + task.category);
                    if (task.dueDate) lines.push("- **Due**: " + task.dueDate);
                    if (task.expiryDate) lines.push("- **Expiry**: " + task.expiryDate);
                    if (!isMinisterSafe && task.owner) lines.push("- **Owner**: " + task.owner);
                    if (isMinisterSafe && taskChecklistMeta.total > 0) {
                        lines.push(`- **Execution Progress**: ${taskChecklistMeta.done}/${taskChecklistMeta.total} (${taskChecklistMeta.percent}%)`);
                    }

                    // Task contacts
                    if (!isMinisterSafe && task.contactIds && task.contactIds.length > 0) {
                        const taskContacts = task.contactIds.map((cid) => contactsById.get(cid)).filter(Boolean);
                        if (taskContacts.length > 0) {
                            lines.push("- **Contacts**: " + taskContacts.map((c) => c.name + (c.role ? " (" + c.role + ")" : "")).join(", "));
                        }
                    }

                    const taskPartners = getTaskPartnerNames(task);
                    if (taskPartners.length) lines.push("- **Partners**: " + taskPartners.join(", "));

                    if (!isMinisterSafe && depth === "full" && task.checklist && task.checklist.length > 0) {
                        lines.push("- **Checklist**:");
                        task.checklist.forEach((item) => {
                            lines.push("  - [" + (item.done ? "x" : " ") + "] " + item.text);
                        });
                    }

                    // Notes: working=latest note only, full=all notes
                    if (!isMinisterSafe && task.notesEntries && task.notesEntries.length > 0) {
                        const notesToShow = depth === "full" ? task.notesEntries : task.notesEntries.slice(-1);
                        lines.push("");
                        lines.push("**Notes:**");
                        notesToShow.forEach((note) => { lines.push(""); lines.push(note.content); });
                    }
                    lines.push("");
                    lines.push("---");
                    lines.push("");
                });
            }
        });

        // Partners
        if (partners.length > 0) {
            lines.push("## Partners");
            lines.push("");
            partners.forEach((partner) => {
                lines.push("### " + partner.name);
                if (partner.tags && partner.tags.length) lines.push("- **Capabilities**: " + partner.tags.join(", "));
                if (!isMinisterSafe) {
                    const flags = partner.qualificationFlags || {};
                    lines.push("- **NDA**: " + (flags.ndaSigned ? "Yes" : "No") + " | **Evaluated**: " + (flags.evaluated ? "Yes" : "No") + " | **Approved**: " + (flags.approved ? "Yes" : "No"));
                }
                if (!isMinisterSafe && depth === "full" && partner.notesEntries && partner.notesEntries.length > 0) {
                    partner.notesEntries.forEach((note) => { lines.push(""); lines.push(note.content); });
                }
                lines.push("");
            });
        }

        // Knowledge Base
        if (!isMinisterSafe && includeKB && depth === "full" && knowledgeBase.length > 0) {
            lines.push("## Knowledge Base");
            lines.push("");
            knowledgeBase.forEach((entry) => {
                lines.push("### " + (entry.title || "Untitled"));
                if (entry.tags && entry.tags.length) lines.push("Tags: " + entry.tags.join(", "));
                lines.push("");
                lines.push(entry.content);
                lines.push("");
                lines.push("---");
                lines.push("");
            });
        }

        // Unlinked tasks
        const unlinked = isMinisterSafe ? [] : tasks.filter((t) => !t.entityId);
        if (unlinked.length > 0) {
            lines.push("## Unlinked Tasks");
            lines.push("");
            unlinked.forEach((task) => {
                lines.push("### " + task.title);
                lines.push("- **Status**: " + task.status + " | **Category**: " + task.category);
                if (task.owner) lines.push("- **Owner**: " + task.owner);
                if (task.contactIds && task.contactIds.length > 0) {
                    const tc = task.contactIds.map((cid) => contactsById.get(cid)).filter(Boolean);
                    if (tc.length > 0) lines.push("- **Contacts**: " + tc.map((c) => c.name).join(", "));
                }
                if (depth === "full" && task.notesEntries && task.notesEntries.length > 0) {
                    task.notesEntries.forEach((note) => { lines.push(""); lines.push(note.content); });
                }
                lines.push("");
            });
        }

        return lines.join("\n");
    },

    // Legacy alias
    exportMarkdown: () => {
        app.openExportModal();
    },

    // Excel/CSV Export
    exportExcel: () => {
        const csvEscape = (val) => {
            const str = String(val == null ? "" : val);
            if (str.includes(",") || str.includes('"') || str.includes("\n") || str.includes("\r")) {
                return '"' + str.replace(/"/g, '""') + '"';
            }
            return str;
        };

        const entityMap = new Map(store.entities.map(e => [e.id, e.name]));
        const partnerMap = new Map(store.partners.map(p => [p.id, p.name]));
        const contactMap = new Map((store.contacts || []).map(c => [c.id, c]));

        // Headers
        const headers = [
            "العنوان", "الفئة", "الحالة", "الجهة", "الشريك",
            "تاريخ الاستحقاق", "المتابعة", "المسؤول",
            "جهات الاتصال", "التقدم", "الملاحظات", "الوسوم",
            "تاريخ الإنشاء", "آخر تحديث"
        ];

        const rows = store.tasks.map(task => {
            const contacts = (task.contactIds || [])
                .map(id => contactMap.get(id))
                .filter(Boolean)
                .map(c => c.name + (c.role ? ` (${c.role})` : ""))
                .join(" | ");

            const checklist = Array.isArray(task.checklist) ? task.checklist : [];
            const done = checklist.filter(i => i.done).length;
            const progress = checklist.length > 0 ? `${done}/${checklist.length}` : "";

            const notes = Array.isArray(task.notesEntries) && task.notesEntries.length > 0
                ? task.notesEntries.map(n => n.content).join("\n---\n")
                : (task.notes || "");

            return [
                task.title || "",
                task.category || "",
                task.status || "",
                entityMap.get(task.entityId) || "",
                partnerMap.get(task.partnerId) || "",
                task.dueDate || "",
                task.followUp || "",
                task.owner || "",
                contacts,
                progress,
                notes,
                (task.tags || []).join(", "),
                (task.createdAt || "").split("T")[0],
                (task.updatedAt || "").split("T")[0]
            ];
        });

        // Build CSV with BOM for Excel Arabic support
        const BOM = "\uFEFF";
        const csv = BOM + [headers, ...rows]
            .map(row => row.map(csvEscape).join(","))
            .join("\r\n");

        const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const anchor = document.createElement("a");
        anchor.href = url;
        anchor.download = `tracker_tasks_${new Date().toISOString().split("T")[0]}.csv`;
        document.body.appendChild(anchor);
        anchor.click();
        anchor.remove();
        URL.revokeObjectURL(url);
    },

    // Export contacts to Excel/CSV
    exportContactsExcel: () => {
        const csvEscape = (val) => {
            const str = String(val == null ? "" : val);
            if (str.includes(",") || str.includes('"') || str.includes("\n") || str.includes("\r")) {
                return '"' + str.replace(/"/g, '""') + '"';
            }
            return str;
        };

        const entityMap = new Map(store.entities.map(e => [e.id, e.name]));

        const headers = ["الاسم", "المنصب", "الجهة", "الهاتف", "البريد", "ملاحظات"];

        const rows = (store.contacts || []).map(c => [
            c.name || "",
            c.role || "",
            entityMap.get(c.entityId) || "",
            c.phone || "",
            c.email || "",
            c.notes || ""
        ]);

        const BOM = "\uFEFF";
        const csv = BOM + [headers, ...rows]
            .map(row => row.map(csvEscape).join(","))
            .join("\r\n");

        const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const anchor = document.createElement("a");
        anchor.href = url;
        anchor.download = `tracker_contacts_${new Date().toISOString().split("T")[0]}.csv`;
        document.body.appendChild(anchor);
        anchor.click();
        anchor.remove();
        URL.revokeObjectURL(url);
    },

    // Import/Export ToggleTheme
    toggleTheme: () => {
        const nextTheme = store.theme === "dark" ? "light" : "dark";
        applyTheme(nextTheme);
        saveData();
    },

    exportData: () => {
        const dataString =
            "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(store, null, 2));
        const anchor = document.createElement("a");
        anchor.setAttribute("href", dataString);
        anchor.setAttribute("download", `tracker_backup_${new Date().toISOString().split("T")[0]}.json`);
        document.body.appendChild(anchor);
        anchor.click();
        anchor.remove();
    },

    importData: (event) => {
        const file = event.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const imported = JSON.parse(e.target.result);
                if (!imported || typeof imported !== "object") {
                    alert("ملف غير صالح.");
                    return;
                }

                if (
                    !Array.isArray(imported.tasks) ||
                    !Array.isArray(imported.entities) ||
                    !Array.isArray(imported.partners)
                ) {
                    alert("ملف غير صالح.");
                    return;
                }

                const stats = {
                    newEntities: 0,
                    newPartners: 0,
                    newTasks: 0,
                    updatedTasks: 0,
                    skippedTasks: 0,
                    newSectors: 0,
                    newAssignments: 0,
                    newKBEntries: 0,
                    updatedKBEntries: 0,
                    skippedKBEntries: 0
                };

                // Smart Merge: Entities
                imported.entities.forEach((entity) => {
                    const exists = store.entities.find(
                        (item) => item.id === entity.id || item.name === entity.name
                    );
                    if (!exists) { store.entities.push(entity); stats.newEntities++; }
                });

                // Smart Merge: Partners
                imported.partners.forEach((partner) => {
                    const exists = store.partners.find(
                        (item) => item.id === partner.id || item.name === partner.name
                    );
                    if (!exists) { store.partners.push(partner); stats.newPartners++; }
                });

                // Smart Merge: Tasks
                imported.tasks.forEach((task) => {
                    const existingIndex = store.tasks.findIndex((item) => item.id === task.id);
                    if (existingIndex > -1) {
                        const existingTask = store.tasks[existingIndex];
                        const existingTime = new Date(
                            existingTask.updatedAt || existingTask.createdAt || 0
                        ).getTime();
                        const importedTime = new Date(task.updatedAt || task.createdAt || 0).getTime();

                        if (importedTime > existingTime) {
                            store.tasks[existingIndex] = task;
                            stats.updatedTasks++;
                        } else {
                            stats.skippedTasks++;
                        }
                    } else {
                        store.tasks.push(task);
                        stats.newTasks++;
                    }
                });

                // Optional merge: sectors
                if (Array.isArray(imported.sectors)) {
                    imported.sectors.forEach((sector) => {
                        if (!sector || !sector.key) return;
                        const exists = store.sectors.find((item) => item.key === sector.key);
                        if (!exists) {
                            store.sectors.push({
                                key: sector.key,
                                label: sector.label || getCanonicalSectorLabel(sector.key)
                            });
                            stats.newSectors++;
                        }
                    });
                }

                // Optional merge: assignments
                if (Array.isArray(imported.assignments)) {
                    imported.assignments.forEach((assignment) => {
                        if (!assignment || !assignment.taskId || !assignment.partnerId) return;

                        const normalized = normalizeSectorTag(
                            assignment.sectorKey || assignment.sector || "general"
                        ) || { key: "general", label: getCanonicalSectorLabel("general") };

                        const role = assignment.role || "primary";

                        const exists = store.assignments.find(
                            (item) =>
                                item.id === assignment.id ||
                                (item.taskId === assignment.taskId &&
                                    item.partnerId === assignment.partnerId &&
                                    item.sectorKey === normalized.key &&
                                    item.role === role &&
                                    item.status !== "inactive")
                        );

                        if (!exists) {
                            store.assignments.push({
                                id: assignment.id || generateAssignmentId(),
                                taskId: assignment.taskId,
                                partnerId: assignment.partnerId,
                                sectorKey: normalized.key,
                                role,
                                status: assignment.status || "active",
                                createdAt: assignment.createdAt || new Date().toISOString(),
                                updatedAt: assignment.updatedAt || new Date().toISOString()
                            });
                            stats.newAssignments++;
                        }
                    });
                }

                // Optional merge: knowledge base
                if (Array.isArray(imported.knowledgeBase)) {
                    imported.knowledgeBase.forEach((entry) => {
                        if (!entry || !entry.id) return;

                        const existingIndex = store.knowledgeBase.findIndex((item) => item.id === entry.id);
                        if (existingIndex > -1) {
                            const existing = store.knowledgeBase[existingIndex];
                            const existingTime = new Date(
                                existing.updatedAt || existing.createdAt || 0
                            ).getTime();
                            const importedTime = new Date(entry.updatedAt || entry.createdAt || 0).getTime();

                            if (importedTime > existingTime) {
                                store.knowledgeBase[existingIndex] = entry;
                                stats.updatedKBEntries++;
                            } else {
                                stats.skippedKBEntries++;
                            }
                        } else {
                            store.knowledgeBase.push(entry);
                            stats.newKBEntries++;
                        }
                    });
                }

                ensureStoreShape();
                saveData();
                const parts = [];
                if (stats.newEntities) parts.push(stats.newEntities + " جهة جديدة");
                if (stats.newPartners) parts.push(stats.newPartners + " شريك جديد");
                if (stats.newTasks) parts.push(stats.newTasks + " مهمة جديدة");
                if (stats.updatedTasks) parts.push(stats.updatedTasks + " مهمة محدّثة");
                if (stats.skippedTasks) parts.push(stats.skippedTasks + " مهمة بدون تغيير");
                if (stats.newSectors) parts.push(stats.newSectors + " قطاع جديد");
                if (stats.newAssignments) parts.push(stats.newAssignments + " إسناد جديد");
                if (stats.newKBEntries) parts.push(stats.newKBEntries + " عنصر معرفة جديد");
                if (stats.updatedKBEntries) parts.push(stats.updatedKBEntries + " عنصر معرفة محدّث");
                if (stats.skippedKBEntries) parts.push(stats.skippedKBEntries + " عنصر معرفة بدون تغيير");
                const summary = parts.length > 0 ? parts.join("، ") : "لا توجد تغييرات جديدة";
                queueAuditEvent("import", "json_import", "merge", stats);
                alert("تم الاستيراد بنجاح!\n\n" + summary);
            } catch (error) {
                alert("حدث خطأ أثناء قراءة الملف.");
            } finally {
                event.target.value = "";
            }
        };

        reader.readAsText(file);
    },

    // ─── Minister Publish Workflow ─────────────────────────
    // Status mapping from internal → minister dashboard
    _ministerStatusMap: {
        "Now": "On Track",
        "Review": "At Risk",
        "Waiting": "At Risk",
        "On Hold": "Delayed",
        "Done": "Completed"
    },

    openPublishMinisterModal: async () => {
        if (!canInviteMembers()) {
            alert("النشر للوزير متاح فقط لصلاحيات Owner/Admin.");
            return;
        }

        const taskId = document.getElementById("task-id").value;
        if (!taskId) return;
        const task = store.tasks.find((t) => t.id === taskId);
        if (!task) return;

        // Pre-fill from task data
        document.getElementById("pm-task-id").value = taskId;
        document.getElementById("pm-project-id").value = ""; // Will be set if editing existing
        document.getElementById("pm-existing-published-at").value = "";
        document.getElementById("pm-title").value = task.title || "";
        document.getElementById("pm-status").value = app._ministerStatusMap[task.status] || "On Track";

        // Auto-fill progress from checklist (#3)
        let progress = 0;
        if (task.checklist && task.checklist.length > 0) {
            const done = task.checklist.filter((c) => c.done).length;
            progress = Math.round((done / task.checklist.length) * 100);
        }
        if (task.status === "Done") progress = 100;
        document.getElementById("pm-progress").value = progress;

        // Auto-fill achievement from latest note (#8)
        const latestNote = (task.notesEntries || []).slice(-1)[0];
        document.getElementById("pm-achievement").value = latestNote ? latestNote.content.substring(0, 200) : "";

        // Auto-fill next step based on status (#8)
        const statusMeta = getCategoryStatusMeta(task);
        const nextStepHint = task.status === "Done"
            ? "تم الانتهاء من المشروع"
            : task.status === "Review"
                ? "المشروع قيد المراجعة"
                : "";
        document.getElementById("pm-next-step").value = nextStepHint;

        // Pre-fill milestone from checklist — first uncompleted item
        const nextChecklistItem = (task.checklist || []).find((c) => !c.done);
        document.getElementById("pm-milestone-name").value = nextChecklistItem ? nextChecklistItem.text : "";
        document.getElementById("pm-milestone-date").value = task.dueDate || "";

        document.getElementById("pm-decision-required").checked = false;
        document.getElementById("pm-decision-fields").style.display = "none";
        document.getElementById("pm-decision-title").value = "";
        document.getElementById("pm-decision-due").value = "";
        document.getElementById("pm-decision-impact").value = "";
        document.getElementById("pm-confidence").value = "estimated";
        document.getElementById("pm-validation-errors").style.display = "none";

        // Reset stale warning and unpublish button
        const staleWarning = document.getElementById("pm-stale-warning");
        if (staleWarning) staleWarning.style.display = "none";
        const unpublishBtn = document.getElementById("pm-unpublish-btn");
        if (unpublishBtn) unpublishBtn.style.display = "none";

        // Check if there is an existing published record for this task
        await app._loadExistingMinisterProject(taskId);

        // Show stale publish warning (#4)
        app._showPublishStaleWarning(task);

        document.getElementById("publish-minister-modal").classList.add("active");
        app.updateMinisterPreview();
    },

    _showPublishStaleWarning: (task) => {
        const staleWarning = document.getElementById("pm-stale-warning");
        const unpublishBtn = document.getElementById("pm-unpublish-btn");
        if (!staleWarning) return;

        const existingPublishedAt = document.getElementById("pm-existing-published-at").value;
        const existingId = document.getElementById("pm-project-id").value;

        if (!existingId || !existingPublishedAt) {
            staleWarning.style.display = "none";
            if (unpublishBtn) unpublishBtn.style.display = "none";
            return;
        }

        // Show unpublish button for existing records (#9)
        if (unpublishBtn) unpublishBtn.style.display = "";

        const publishedDate = new Date(existingPublishedAt);
        const now = new Date();
        const daysSincePublish = Math.floor((now - publishedDate) / 86400000);

        const taskUpdatedAt = task.updatedAt ? new Date(task.updatedAt) : null;
        const taskChangedSincePublish = taskUpdatedAt && taskUpdatedAt > publishedDate;

        let warningHtml = "";
        let warningLevel = "info"; // info, warning, danger

        if (daysSincePublish > 14 || taskChangedSincePublish) {
            warningLevel = daysSincePublish > 14 ? "danger" : "warning";
        }

        if (daysSincePublish === 0) {
            warningHtml = `<i class="ph ph-check-circle"></i> تم النشر اليوم`;
            warningLevel = "success";
        } else {
            warningHtml = `<i class="ph ph-clock"></i> آخر نشر: <strong>منذ ${daysSincePublish} يوم</strong>`;
        }

        if (taskChangedSincePublish) {
            warningHtml += ` — <span style="color:var(--gold);"><i class="ph ph-warning"></i> تم تعديل المهمة بعد النشر</span>`;
        }

        const colorMap = {
            success: { bg: "#ecfdf5", color: "#065f46", border: "#10b981" },
            info: { bg: "#eff6ff", color: "#1e40af", border: "#3b82f6" },
            warning: { bg: "#fffbeb", color: "#92400e", border: "#f59e0b" },
            danger: { bg: "#fef2f2", color: "#991b1b", border: "#ef4444" }
        };
        const colors = colorMap[warningLevel];

        staleWarning.style.display = "block";
        staleWarning.style.background = colors.bg;
        staleWarning.style.color = colors.color;
        staleWarning.style.borderRight = `3px solid ${colors.border}`;
        staleWarning.innerHTML = warningHtml;
    },

    _loadExistingMinisterProject: async (sourceTaskId) => {
        if (!supabaseSyncState.client) return;
        try {
            const { data, error } = await supabaseSyncState.client
                .from("minister_projects")
                .select("*")
                .eq("team_id", getCurrentTeamId())
                .eq("source_task_id", sourceTaskId)
                .is("deleted_at", null)
                .order("updated_at", { ascending: false })
                .limit(1)
                .maybeSingle();

            if (error) {
                console.warn("Failed to load existing minister publish record.", error);
                return;
            }

            if (data) {
                document.getElementById("pm-project-id").value = data.id;
                document.getElementById("pm-existing-published-at").value = data.published_at || "";
                document.getElementById("pm-title").value = data.title || "";
                document.getElementById("pm-status").value = data.dashboard_status || "On Track";
                document.getElementById("pm-progress").value = data.progress_percent || 0;
                document.getElementById("pm-achievement").value = data.achievement_summary || "";
                document.getElementById("pm-next-step").value = data.next_step_summary || "";
                document.getElementById("pm-milestone-name").value = data.next_milestone_name || "";
                document.getElementById("pm-milestone-date").value = data.next_milestone_date || "";
                document.getElementById("pm-confidence").value = data.confidence || "estimated";

                if (data.decision_required) {
                    document.getElementById("pm-decision-required").checked = true;
                    document.getElementById("pm-decision-fields").style.display = "block";
                    document.getElementById("pm-decision-title").value = data.decision_title || "";
                    document.getElementById("pm-decision-due").value = data.decision_due_date || "";
                    document.getElementById("pm-decision-impact").value = data.decision_impact || "";
                }
            }
        } catch (e) {
            // No existing record — that's fine
        }
    },

    _validateMinisterPublish: (publishState = "draft") => {
        const errors = [];
        const title = document.getElementById("pm-title").value.trim();
        const progress = parseInt(document.getElementById("pm-progress").value, 10);
        const status = document.getElementById("pm-status").value;
        const decisionRequired = document.getElementById("pm-decision-required").checked;
        const taskId = document.getElementById("pm-task-id").value;
        const task = store.tasks.find((t) => t.id === taskId);

        if (!title) errors.push("عنوان المشروع مطلوب");
        if (title.length > 200) errors.push("عنوان المشروع يجب أن لا يزيد عن 200 حرف");
        if (isNaN(progress) || progress < 0 || progress > 100) errors.push("نسبة التقدم يجب أن تكون بين 0 و 100");
        if (!status) errors.push("الحالة مطلوبة");
        if (publishState === "published" && (!task || !task.entityId)) {
            errors.push("لا يمكن النشر بدون ربط المهمة بجهة (Entity).");
        }

        if (decisionRequired) {
            const decisionTitle = document.getElementById("pm-decision-title").value.trim();
            if (!decisionTitle) errors.push("عنوان القرار مطلوب عند وجود قرار");
            if (decisionTitle.length > 200) errors.push("عنوان القرار يجب أن لا يزيد عن 200 حرف");
        }

        const errEl = document.getElementById("pm-validation-errors");
        if (errors.length > 0) {
            errEl.innerHTML = errors.map((e) => "• " + e).join("<br>");
            errEl.style.display = "block";
            return false;
        }
        errEl.style.display = "none";
        return true;
    },

    _buildMinisterProjectRecord: (publishState) => {
        const taskId = document.getElementById("pm-task-id").value;
        const existingId = document.getElementById("pm-project-id").value;
        const existingPublishedAt = document.getElementById("pm-existing-published-at").value;
        const decisionRequired = document.getElementById("pm-decision-required").checked;
        const task = store.tasks.find((t) => t.id === taskId);

        const record = {
            team_id: getCurrentTeamId(),
            entity_id: task ? task.entityId : null,
            source_task_id: taskId,
            title: document.getElementById("pm-title").value.trim(),
            progress_percent: parseInt(document.getElementById("pm-progress").value, 10) || 0,
            dashboard_status: document.getElementById("pm-status").value,
            achievement_summary: document.getElementById("pm-achievement").value.trim() || null,
            next_step_summary: document.getElementById("pm-next-step").value.trim() || null,
            next_milestone_name: document.getElementById("pm-milestone-name").value.trim() || null,
            next_milestone_date: document.getElementById("pm-milestone-date").value || null,
            decision_required: decisionRequired,
            decision_title: decisionRequired ? document.getElementById("pm-decision-title").value.trim() || null : null,
            decision_due_date: decisionRequired ? document.getElementById("pm-decision-due").value || null : null,
            decision_impact: decisionRequired ? document.getElementById("pm-decision-impact").value.trim() || null : null,
            last_verified_at: new Date().toISOString(),
            confidence: document.getElementById("pm-confidence").value,
            publish_state: publishState,
            updated_at: new Date().toISOString()
        };

        if (existingId) {
            record.id = existingId;
        }

        if (publishState === "published") {
            // Preserve the original first-publish timestamp when already published.
            record.published_at = existingPublishedAt || new Date().toISOString();
            record.published_by = authState.user ? authState.user.id : null;
        }

        return record;
    },

    saveMinisterDraft: async () => {
        if (!app._validateMinisterPublish("draft")) return;
        await app._upsertMinisterProject("draft");
    },

    publishToMinister: async () => {
        if (!app._validateMinisterPublish("published")) return;
        await app._upsertMinisterProject("published");
    },

    unpublishFromMinister: async () => {
        if (!canInviteMembers()) {
            alert("إلغاء النشر متاح فقط لصلاحيات Owner/Admin.");
            return;
        }

        const projectId = document.getElementById("pm-project-id").value;
        const taskId = document.getElementById("pm-task-id").value;
        if (!projectId) {
            alert("لا يوجد سجل منشور لإلغائه.");
            return;
        }

        if (!confirm("هل تريد إلغاء نشر هذا المشروع؟ سيختفي من لوحة الوزير فوراً.")) return;

        if (app.isLocalMode() && !supabaseSyncState.client) {
            // Local mode
            const task = store.tasks.find((t) => t.id === taskId);
            if (task) {
                task.publishedToMinister = false;
                task.ministerPublishState = "";
                task.ministerLastSyncedAt = "";
                saveData();
                renderAll();
            }
            document.getElementById("publish-minister-modal").classList.remove("active");
            alert("تم إلغاء النشر بنجاح (وضع محلي).");
            return;
        }

        try {
            const { error } = await supabaseSyncState.client
                .from("minister_projects")
                .update({ deleted_at: new Date().toISOString(), publish_state: "unpublished" })
                .eq("id", projectId)
                .eq("team_id", getCurrentTeamId());

            if (error) {
                alert("فشل إلغاء النشر: " + error.message);
                return;
            }

            // Update local state
            const task = store.tasks.find((t) => t.id === taskId);
            if (task) {
                task.publishedToMinister = false;
                task.ministerPublishState = "";
                task.ministerLastSyncedAt = "";
                saveData();
                renderAll();
            }

            queueAuditEvent("minister_project", projectId, "unpublish", {
                source_task_id: taskId
            });

            document.getElementById("publish-minister-modal").classList.remove("active");
            alert("تم إلغاء النشر بنجاح. المشروع لم يعد يظهر للوزير.");
        } catch (e) {
            console.error("Unpublish error:", e);
            alert("حدث خطأ أثناء إلغاء النشر.");
        }
    },

    _upsertMinisterProject: async (publishState) => {
        if (!canInviteMembers()) {
            alert("النشر للوزير متاح فقط لصلاحيات Owner/Admin.");
            return;
        }

        if (!supabaseSyncState.client && !app.isLocalMode()) {
            alert("يجب الاتصال بـ Supabase أولاً أو استخدام الوضع المحلي");
            return;
        }

        const record = app._buildMinisterProjectRecord(publishState);

        if (app.isLocalMode() && !supabaseSyncState.client) {
            // Local mode simulation
            const sourceTaskId = record.source_task_id;
            const task = store.tasks.find(t => t.id === sourceTaskId);
            if (task) {
                task.publishedToMinister = (publishState === "published");
                task.ministerPublishState = publishState;
                task.ministerLastSyncedAt = publishState === "published"
                    ? (record.last_verified_at || record.updated_at || new Date().toISOString())
                    : "";
                saveData();
                renderAll(); // Re-render to show badge
            }
            document.getElementById("publish-minister-modal").classList.remove("active");
            alert(publishState === "published" ? "تم النشر بنجاح! (وضع محلي - تم الحفظ للعرض فقط)" : "تم حفظ المسودة بنجاح. (وضع محلي)");
            return;
        }

        try {
            let result;
            if (record.id) {
                // Update existing
                result = await supabaseSyncState.client
                    .from("minister_projects")
                    .update(record)
                    .eq("id", record.id)
                    .eq("team_id", record.team_id);
            } else {
                // Insert or merge by (team_id, source_task_id) to avoid duplicate publish records.
                result = await supabaseSyncState.client
                    .from("minister_projects")
                    .upsert(record, { onConflict: "team_id,source_task_id" })
                    .select("id,published_at")
                    .single();

                if (
                    result.error &&
                    String(result.error.message || "")
                        .toLowerCase()
                        .includes("no unique or exclusion constraint")
                ) {
                    // Backward compatibility when the unique index is missing.
                    result = await supabaseSyncState.client
                        .from("minister_projects")
                        .insert(record)
                        .select("id,published_at")
                        .single();
                }

                if (result.data) {
                    document.getElementById("pm-project-id").value = result.data.id;
                    document.getElementById("pm-existing-published-at").value = result.data.published_at || "";
                }
            }

            if (result.error) {
                console.error("Minister publish error:", result.error);
                alert("حدث خطأ أثناء النشر: " + result.error.message);
                return;
            }

            if (publishState === "published" && record.published_at) {
                document.getElementById("pm-existing-published-at").value = record.published_at;
            }

            // Update local task published state
            const sourceTaskId = record.source_task_id;
            const task = store.tasks.find(t => t.id === sourceTaskId);
            if (task) {
                task.publishedToMinister = (publishState === "published");
                task.ministerPublishState = publishState;
                task.ministerLastSyncedAt = publishState === "published"
                    ? (record.last_verified_at || record.updated_at || new Date().toISOString())
                    : "";
                saveData();
                renderAll(); // Re-render to show badge
            }

            // Sync checklist items → minister_milestones (#5)
            const projectId = document.getElementById("pm-project-id").value || (result.data && result.data.id);
            if (publishState === "published" && projectId && task) {
                await app._syncChecklistToMilestones(projectId, task);
            }

            // Audit
            queueAuditEvent("minister_project", record.id || "new", publishState === "published" ? "publish" : "draft", {
                title: record.title,
                status: record.dashboard_status,
                source_task_id: record.source_task_id
            });

            document.getElementById("publish-minister-modal").classList.remove("active");
            alert(publishState === "published" ? "تم النشر بنجاح! البيانات ستظهر للوزير فوراً." : "تم حفظ المسودة بنجاح.");
        } catch (e) {
            console.error("Minister publish exception:", e);
            alert("حدث خطأ غير متوقع");
        }
    },

    _syncChecklistToMilestones: async (projectId, task) => {
        if (!supabaseSyncState.client || !projectId) return;
        const checklist = Array.isArray(task.checklist) ? task.checklist : [];
        if (checklist.length === 0) return;

        try {
            const teamId = getCurrentTeamId();
            const nowIso = new Date().toISOString();

            // Build milestones from checklist items
            const milestoneRows = checklist.map((item, idx) => ({
                team_id: teamId,
                project_id: projectId,
                name: item.text || `خطوة ${idx + 1}`,
                status: item.done ? "completed" : "pending",
                sort_order: idx + 1,
                public_note: null,
                due_date: task.dueDate || null,
                updated_at: nowIso,
                created_at: nowIso
            }));

            // Delete old milestones for this project, then insert fresh
            await supabaseSyncState.client
                .from("minister_milestones")
                .delete()
                .eq("project_id", projectId)
                .eq("team_id", teamId);

            const { error } = await supabaseSyncState.client
                .from("minister_milestones")
                .insert(milestoneRows);

            if (error) {
                console.warn("Failed to sync milestones:", error.message);
            }
        } catch (e) {
            console.warn("Milestone sync exception:", e);
        }
    },

    updateMinisterPreview: () => {
        const container = document.getElementById("pm-live-preview-container");
        if (!container) return;

        const title = document.getElementById("pm-title").value.trim() || "عنوان المشروع...";
        const status = document.getElementById("pm-status").value || "On Track";
        const progress = parseInt(document.getElementById("pm-progress").value, 10) || 0;
        const achievement = document.getElementById("pm-achievement").value.trim();
        const nextStep = document.getElementById("pm-next-step").value.trim();
        const decisionRequired = document.getElementById("pm-decision-required").checked;
        const confidence = document.getElementById("pm-confidence").value || "verified";

        // Status mapping to CSS class
        const statusClassMap = {
            "On Track": "status-on-track",
            "At Risk": "status-at-risk",
            "Delayed": "status-delayed",
            "Completed": "status-completed"
        };
        const statusTextMap = {
            "On Track": "على المسار",
            "At Risk": "يحتاج متابعة",
            "Delayed": "متأخر",
            "Completed": "مكتمل"
        };
        const statusClass = statusClassMap[status] || "status-on-track";
        const statusText = statusTextMap[status] || "على المسار";

        let html = `
        <div class="m-project-card" style="box-shadow: none; border: 1px solid var(--border); margin: 0;">
            <div class="m-project-card-header">
                <div style="display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:12px;">
                    <h3 class="m-project-title" style="margin:0; font-size:1.1rem; color:var(--text-primary); font-weight:700;">${app.escapeHtml(title)}</h3>
                    <span class="m-project-status ${statusClass}">${statusText}</span>
                </div>
                
                <div class="m-project-progress-container" style="margin-bottom:16px;">
                    <div style="display:flex; justify-content:space-between; margin-bottom:4px; font-size:0.875rem; color:var(--text-secondary);">
                        <span>نسبة الإنجاز</span>
                        <span style="font-weight:600; color:var(--text-primary);">${progress}%</span>
                    </div>
                    <div class="m-project-progress-bar">
                        <div class="m-project-progress-fill" style="width: ${progress}%"></div>
                    </div>
                </div>
            </div>
            
            <div class="m-project-card-body" style="padding: 16px;">
                ${achievement ? `
                <div class="m-project-detail-row" style="display:flex; gap:12px; margin-bottom:12px; color:var(--text-secondary); font-size:0.875rem; align-items:flex-start;">
                    <i class="ph ph-trophy" style="color:var(--gold); font-size:1.25rem; margin-top:2px;"></i>
                    <span style="line-height:1.5;">${app.escapeHtml(achievement)}</span>
                </div>` : ''}
                
                ${nextStep ? `
                <div class="m-project-detail-row" style="display:flex; gap:12px; color:var(--text-secondary); font-size:0.875rem; align-items:flex-start;">
                    <i class="ph ph-arrow-circle-left" style="color:var(--primary); font-size:1.25rem; margin-top:2px;"></i>
                    <span style="line-height:1.5;">${app.escapeHtml(nextStep)}</span>
                </div>` : ''}
                
                ${!achievement && !nextStep ? `
                <div style="color:var(--text-muted); font-size:0.875rem; font-style:italic; text-align:center; padding: 12px 0;">
                    لم يتم إدخال ملخص للإنجاز أو الخطوات القادمة
                </div>` : ''}
            </div>
            
            <div class="m-project-card-footer" style="padding: 12px 16px; background:var(--surface); border-top:1px solid var(--border); display:flex; justify-content:space-between; align-items:center;">
                <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
                    ${decisionRequired ? `
                    <span class="m-project-decision-flag" style="color:#ef4444; background:rgba(239,68,68,0.1); padding:4px 8px; border-radius:4px; display:flex; align-items:center; gap:4px; font-size:0.75rem; font-weight:700;">
                        <i class="ph ph-seal-warning" style="font-size:1rem;"></i> قرار مطلوب
                    </span>` : ''}
                    
                    <span class="m-project-confidence" style="color:var(--text-tertiary); display:flex; align-items:center; gap:4px; font-size:0.75rem;">
                        <i class="ph ph-${confidence === 'verified' ? 'check-circle' : 'warning'}" style="font-size:1rem; color:${confidence === 'verified' ? '#10b981' : '#f59e0b'}"></i>
                        ${confidence === 'verified' ? 'موثق' : 'تقديري'}
                    </span>
                </div>
            </div>
        </div>`;

        container.innerHTML = html;
    }
};

window.app = app; // Expose to global scope for inline handlers
