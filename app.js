/**
 * Project Tracker App Logic
 */

const CANONICAL_SECTORS = [
    {
        key: "general",
        label: "عام",
        aliases: ["general", "عام", "other", "misc", "متنوع"]
    },
    {
        key: "consulting",
        label: "استشارات",
        aliases: ["consulting", "consultancy", "advisory", "استشارات", "استشاري", "استشارية"]
    },
    {
        key: "planning",
        label: "تخطيط",
        aliases: ["planning", "plan", "pm", "pmo", "تخطيط", "ادارة مشروع", "project management"]
    },
    {
        key: "strategy",
        label: "استراتيجية",
        aliases: ["strategy", "strategic", "استراتيجية", "استراتيجيات", "strategic development"]
    },
    {
        key: "infra",
        label: "بنية تحتية",
        aliases: ["infra", "infrastructure", "بنية تحتية", "datacenter", "hosting"]
    },
    {
        key: "network",
        label: "شبكات",
        aliases: ["network", "networks", "networking", "شبكات", "lan", "wan"]
    },
    {
        key: "electricity",
        label: "كهرباء",
        aliases: ["electric", "electricity", "power", "كهرباء"]
    },
    {
        key: "software",
        label: "برمجيات",
        aliases: ["software", "development", "dev", "tech", "برمجيات", "تقني", "tech development"]
    },
    {
        key: "web",
        label: "تطوير ويب",
        aliases: ["web", "website", "web dev", "web development", "تطوير ويب", "موقع"]
    },
    {
        key: "mobile",
        label: "تطبيقات",
        aliases: ["mobile", "app", "app dev", "app development", "تطبيقات", "برمجة تطبيقات"]
    },
    {
        key: "erp",
        label: "ERP",
        aliases: ["erp", "enterprise resource planning", "موارد مؤسسية", "نظام موارد"]
    },
    {
        key: "data",
        label: "بيانات",
        aliases: ["data", "database", "analytics", "bi", "بيانات", "تحليلات", "ذكاء اعمال"]
    },
    {
        key: "ocr",
        label: "OCR",
        aliases: ["ocr", "optical character recognition", "استخراج نص", "تعرف بصري"]
    },
    {
        key: "archiving",
        label: "أرشفة",
        aliases: ["archiving", "archive", "ارشفة", "أرشفة", "digitization", "scan"]
    },
    {
        key: "security",
        label: "أمن",
        aliases: ["security", "cybersecurity", "امن", "أمن", "soc", "siem"]
    },
    {
        key: "operations",
        label: "تشغيل",
        aliases: ["operations", "ops", "operation", "تشغيل", "run"]
    },
    {
        key: "recruiting",
        label: "توظيف",
        aliases: ["recruiting", "recruitment", "hiring", "توظيف", "موارد بشرية"]
    },
    {
        key: "lms",
        label: "LMS",
        aliases: ["lms", "learning management", "training platform", "منصة تعليم"]
    },
    {
        key: "digital-transformation",
        label: "تحول رقمي",
        aliases: ["digital transformation", "dx", "تحول رقمي"]
    }
];

const CANONICAL_SECTOR_LABELS = new Map(
    CANONICAL_SECTORS.map((sector) => [sector.key, sector.label])
);

const SECTOR_ALIAS_MAP = buildSectorAliasMap();

// Model & Default State
const DEFAULT_DOC = {
    entities: [],
    partners: [],
    tasks: [],
    sectors: CANONICAL_SECTORS.map((sector) => ({ key: sector.key, label: sector.label })),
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
    notificationsSchemaMissingNotified: false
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

function canInviteMembers() {
    return authState.teamRole === "owner" || authState.teamRole === "admin";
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

    if (!supabaseSyncState.enabled) {
        if (loginBtn) loginBtn.classList.add("hidden");
        if (logoutBtn) logoutBtn.classList.add("hidden");
        if (inviteBtn) inviteBtn.classList.add("hidden");
        setAuthStatusBadge("وضع محلي", false);
        return;
    }

    if (!isAuthenticated()) {
        if (loginBtn) loginBtn.classList.remove("hidden");
        if (logoutBtn) logoutBtn.classList.add("hidden");
        if (inviteBtn) inviteBtn.classList.add("hidden");
        setAuthStatusBadge("غير مسجل", false);
        return;
    }

    if (loginBtn) loginBtn.classList.add("hidden");
    if (logoutBtn) logoutBtn.classList.remove("hidden");
    if (inviteBtn) inviteBtn.classList.toggle("hidden", !canInviteMembers());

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

    await bootstrapAuthTeam();
    updateAuthUi();

    if (authState.teamId) {
        await hydrateStoreFromSupabase();
    }

    // If auth succeeded, show the app
    if (isAuthenticated()) {
        localStorage.removeItem("tracker_local_mode");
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

        const [entitiesRows, partnersRows, sectorsRows, tasksRows, assignmentRows, knowledgeRows, contactsRows, notificationsRows] =
            await Promise.all([
                fetchSupabaseRows("entities", "name"),
                fetchSupabaseRows("partners", "name"),
                fetchSupabaseRows("sectors", "label"),
                fetchSupabaseRows("tasks", "updated_at"),
                fetchSupabaseRows("assignments", "updated_at"),
                fetchSupabaseRows("knowledge_base", "updated_at"),
                contactsPromise,
                notificationsPromise
            ]);

        const remoteDoc = {
            entities: entitiesRows.map(mapEntityFromRow),
            partners: partnersRows.map(mapPartnerFromRow),
            sectors: sectorsRows.map(mapSectorFromRow),
            tasks: tasksRows.map(mapTaskFromRow),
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
    document.documentElement.setAttribute("data-theme", store.theme);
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
        store.sectors.push({
            key,
            label: preferredLabel || getCanonicalSectorLabel(key)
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

// --- Setup ---
document.addEventListener("DOMContentLoaded", async () => {
    cacheSimpleModalDefaults();
    loadData();
    setupEventListeners();

    // Check if we have a stored local mode preference
    const localMode = localStorage.getItem("tracker_local_mode");

    if (localMode === "true") {
        // User previously chose local mode — skip auth, show app
        showApp();
    } else {
        // Show loading state in auth gate
        showAuthForm("auth-form-loading");
        await initializeAuth();
        if (isAuthenticated()) {
            showApp();
        } else {
            // Check if Supabase is even configured
            const config = getSupabaseConfig();
            if (!config) {
                // No Supabase config — go straight to app in local mode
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

function renderSidebar() {
    const entitiesList = document.getElementById("entities-list");
    entitiesList.innerHTML = store.entities
        .map((entity) => {
            const count = store.tasks.filter((t) => t.entityId === entity.id).length;
            return `
        <li class="${currentFilter.entityId === entity.id ? "active-filter" : ""}">
            <span onclick="app.setFilter('entity', '${entity.id}')" style="flex:1;cursor:pointer">${escapeHtml(entity.name)}</span>
            <span class="sidebar-count">${count}</span>
            <button class="icon-btn xs dossier-btn" onclick="event.stopPropagation(); app.viewEntityDossier('${entity.id}')" title="ملف الجهة"><i class="ph ph-identification-card"></i></button>
        </li>
    `;
        })
        .join("");

    const partnersList = document.getElementById("partners-list");
    partnersList.innerHTML = store.partners
        .map((partner) => {
            const count = store.tasks.filter((t) => taskHasPartner(t, partner.id)).length;
            return `
        <li onclick="app.setFilter('partner', '${partner.id}')" class="${
                currentFilter.partnerId === partner.id ? "active-filter" : ""
            }">
            <span>${escapeHtml(partner.name)}</span>
            <span class="sidebar-count">${count}</span>
        </li>
    `;
        })
        .join("");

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
    const sectors = getTaskSectorKeys(task).map((key) => getSectorLabel(key));

    // Category badge color
    const catClass = { Agreement: "badge-agreement", Project: "badge-project", Meeting: "badge-meeting", Visit: "badge-visit", Task: "badge-task" }[task.category] || "badge-task";
    let badges = `<span class="badge category ${catClass}">${escapeHtml(task.category || "Task")}</span>`;

    if (entity && entity !== "-") badges += `<span class="badge entity">${escapeHtml(entity)}</span>`;

    if (partnerNames.length > 0) {
        const firstPartners = partnerNames.slice(0, 2);
        const overflow = partnerNames.length - firstPartners.length;
        badges += `<span class="badge partner">${escapeHtml(firstPartners.join("، "))}${
            overflow > 0 ? ` +${overflow}` : ""
        }</span>`;
    }

    // Follow up queue logic
    const today = new Date().toISOString().split("T")[0];
    if (task.followUp && task.followUp <= today && task.status !== "Done") {
        badges += `<span class="badge due"><i class="ph ph-warning"></i> متابعة مطلوبة!</span>`;
    }

    // Checklist progress
    const checkDone = (task.checklist || []).filter((c) => c.done).length;
    const checkTotal = (task.checklist || []).length;
    if (checkTotal > 0) {
        badges += `<span class="badge checklist-progress-badge"><i class="ph ph-checks"></i> ${checkDone}/${checkTotal}</span>`;
    }

    sectors.forEach((label) => {
        badges += `<span class="badge tag badge-sector"><i class="ph ph-grid-four"></i> ${escapeHtml(label)}</span>`;
    });

    // Due date color
    let dueDateClass = "";
    if (task.dueDate) {
        const diffDays = Math.ceil((new Date(task.dueDate) - new Date()) / 86400000);
        if (diffDays < 0) dueDateClass = "due-overdue";
        else if (diffDays <= 3) dueDateClass = "due-urgent";
        else dueDateClass = "due-ok";
    }

    // Checklist progress bar
    const progressPercent = checkTotal > 0 ? Math.round((checkDone / checkTotal) * 100) : 0;
    const progressBar = checkTotal > 0
        ? `<div class="checklist-progress-bar"><div class="checklist-progress-fill" style="width:${progressPercent}%"></div></div>`
        : "";

    // Quick status select
    const statusOptions = COLUMNS.map(
        (col) => `<option value="${col.id}" ${task.status === col.id ? "selected" : ""}>${col.title.split("(")[0].trim()}</option>`
    ).join("");

    return `
        <div class="task-card" draggable="true" ondragstart="app.drag(event, '${task.id}')" onclick="app.openTaskModal('${task.id}')">
            <div class="card-header">
                <i class="ph ph-dots-six-vertical drag-handle"></i>
                <div class="card-title">${highlightSearch(task.title)}</div>
            </div>
            <div class="card-badges" style="margin-top:0.5rem;">
                ${badges}
            </div>
            ${progressBar}
            <div class="card-footer">
                <div class="card-meta">
                    <i class="ph ph-user"></i> ${escapeHtml(task.owner || "غير محدد")}
                </div>
                ${
                    task.dueDate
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

            return `
            <tr onclick="app.openTaskModal('${task.id}')">
                <td style="font-weight:600;">${escapeHtml(task.title)}</td>
                <td><span class="badge" style="background:#f1f5f9; color:#334155;">${escapeHtml(task.status)}</span></td>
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
                                ${
                                    workload > 0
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
                                            <span class="assignment-badge ${
                                                assignment.role === "primary" ? "primary" : "secondary"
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
                                        <select class="assignment-select" onchange="app.assignPartnerToSector('${task.id}', '${sector.key}', this.value, '${
                                assignments.length ? "backup" : "primary"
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
                                        الحالة: ${escapeHtml(task.status || "-")} ${
                        task.dueDate ? `• الاستحقاق: ${escapeHtml(task.dueDate)}` : ""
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
                            ${
    notification.taskId
        ? `<button class="btn secondary xs" onclick="app.openTaskModal('${notification.taskId}')"><i class="ph ph-arrow-up-right"></i> فتح المهمة</button>`
        : ""
}
                        </div>
                    </div>
                    <div class="notification-actions">
                        ${
    isUnread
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
        chips.push(`
            <div class="filter-chip">
                قطاع: ${escapeHtml(getSectorLabel(currentFilter.sectorKey))}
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
    requestLogin: async () => {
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
        const email = (emailInput?.value || "").trim();
        if (!email) { emailInput?.focus(); return; }

        const btn = document.getElementById("auth-submit-btn");
        btn.disabled = true;
        btn.innerHTML = '<i class="ph ph-spinner ph-spin"></i> جاري الإرسال...';

        const { error } = await supabaseSyncState.client.auth.signInWithOtp({
            email,
            options: { emailRedirectTo: window.location.href }
        });

        btn.disabled = false;
        btn.innerHTML = '<i class="ph ph-paper-plane-tilt"></i> إرسال رابط الدخول';

        if (error) {
            alert("تعذر إرسال رابط الدخول: " + error.message);
            return;
        }

        showAuthForm("auth-form-sent");
    },

    enterLocalMode: () => {
        localStorage.setItem("tracker_local_mode", "true");
        showApp();
    },

    showLoginForm: () => {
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
        localStorage.removeItem("tracker_local_mode");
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

        const email = prompt("أدخل بريد العضو (يجب أن يكون سجل الدخول مرة واحدة على الأقل):");
        if (!email) return;

        const roleInput = prompt("الدور: owner أو admin أو member", "member");
        const role = (roleInput || "member").trim().toLowerCase();
        if (!["owner", "admin", "member"].includes(role)) {
            alert("دور غير صالح. استخدم owner أو admin أو member.");
            return;
        }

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
        }

        if (type === "partner") {
            currentFilter.partnerId = value;
            currentFilter.entityId = null;
        }

        currentFilter.sectorKey = null;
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
            { type: "action", icon: "ph-moon", label: "تبديل المظهر", desc: "فاتح / داكن", action: () => { app.toggleTheme(); } },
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
    openEntityModal: () => {
        resetSimpleModalDefaults();
        document.getElementById("simple-modal").classList.add("active");
        document.getElementById("simple-modal-title").innerText = "إضافة وزارة / جهة جديدة";
        document.getElementById("simple-modal-type").value = "entity";
        document.getElementById("simple-modal-name").value = "";
        document.getElementById("simple-modal-tags").value = "";
    },

    openPartnerModal: () => {
        resetSimpleModalDefaults();
        document.getElementById("simple-modal").classList.add("active");
        document.getElementById("simple-modal-title").innerText = "إضافة شريك / شركة جديدة";
        document.getElementById("simple-modal-type").value = "partner";
        document.getElementById("simple-modal-name").value = "";
        document.getElementById("simple-modal-tags").value = "";
    },

    saveSimpleModal: () => {
        const value = document.getElementById("simple-modal-name").value.trim();
        const type = document.getElementById("simple-modal-type").value;
        const tagsRaw = document.getElementById("simple-modal-tags").value;
        const tags = tagsRaw
            .split(",")
            .map((item) => item.trim())
            .filter(Boolean);

        if (!value) return;

        if (type === "entity") {
            const entity = { id: generateId("ent"), name: value, tags };
            store.entities.push(entity);
            queueAuditEvent("entity", entity.id, "create", { name: value });
        } else {
            const partner = { id: generateId("prt"), name: value, tags };
            store.partners.push(partner);
            queueAuditEvent("partner", partner.id, "create", { name: value });
            getSectorKeysFromTags(tags, { includeGeneral: false, register: true });
        }

        document.getElementById("simple-modal").classList.remove("active");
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
        entitySelect.innerHTML = store.entities.map((e) => `<option value="${e.id}">${escapeHtml(e.name)}</option>`).join("");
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
        app.updateExportPreview();
        modal.classList.add("active");
    },

    updateExportPreview: () => {
        const scope = document.getElementById("export-scope").value;
        const depth = document.getElementById("export-depth").value;
        const stats = app.getExportStats(scope);
        const container = document.getElementById("export-preview-stats");
        const lastExport = store.settings.lastExportTimestamp;
        const lastStr = lastExport ? new Date(lastExport).toLocaleDateString("ar-SA") + " " + new Date(lastExport).toLocaleTimeString("ar-SA") : "لم يتم التصدير من قبل";
        container.innerHTML = `
            <div class="export-stat-row"><span>الجهات:</span> <strong>${stats.entities}</strong></div>
            <div class="export-stat-row"><span>المهام:</span> <strong>${stats.tasks}</strong></div>
            <div class="export-stat-row"><span>الشركاء:</span> <strong>${stats.partners}</strong></div>
            <div class="export-stat-row"><span>جهات الاتصال:</span> <strong>${stats.contacts}</strong></div>
            <div class="export-stat-row"><span>العمق:</span> <strong>${{briefing: "ملخص", working: "متوسط", full: "كامل"}[depth]}</strong></div>
            <div class="export-stat-row" style="color:var(--text-muted);font-size:0.8rem"><span>آخر تصدير:</span> ${lastStr}</div>
        `;
    },

    getExportStats: (scope) => {
        const entityId = document.getElementById("export-entity-select")?.value;
        const scoped = getScopedExportData(scope, entityId);
        return {
            entities: scoped.entities.length,
            tasks: scoped.tasks.length,
            partners: scoped.partners.length,
            contacts: scoped.contacts.length
        };
    },

    executeExport: () => {
        const scope = document.getElementById("export-scope").value;
        const depth = document.getElementById("export-depth").value;
        const entityId = document.getElementById("export-entity-select")?.value;

        if (scope === "entity" && !entityId) {
            alert("يرجى اختيار جهة قبل التصدير بنطاق (جهة محددة).");
            return;
        }

        const md = app.buildContextPack(scope, depth, entityId);

        const today = new Date().toISOString().split("T")[0];
        const scopeLabel = { all: "all", entity: entityId ? getEntityName(entityId).replace(/\s/g, "-") : "entity", active: "active", diff: "changes" }[scope] || "export";
        const filename = `context-${scopeLabel}-${depth}-${today}.md`;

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
        saveData();

        document.getElementById("export-modal").classList.remove("active");
    },

    buildContextPack: (scope, depth, entityId) => {
        const lines = [];
        const today = new Date().toISOString().split("T")[0];
        const scoped = getScopedExportData(scope, entityId);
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
        const byStatus = {};
        tasks.forEach((t) => { byStatus[t.status] = (byStatus[t.status] || 0) + 1; });
        const statusLine = Object.entries(byStatus).map(([s, c]) => s + ": " + c).join(" | ");

        lines.push("# " + (scope === "diff" ? "Changes Since Last Export" : "Project Context Pack"));
        lines.push("");
        lines.push("## Executive Summary");
        lines.push("");
        lines.push("| Metric | Value |");
        lines.push("|--------|-------|");
        lines.push("| Entities | " + entities.length + " |");
        lines.push("| Tasks | " + tasks.length + " (" + statusLine + ") |");
        lines.push("| Overdue | " + overdue.length + (overdue.length > 0 ? " ⚠" : "") + " |");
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
            if (entityContacts.length > 0) {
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
            if (entity.notesEntries && entity.notesEntries.length > 0) {
                const notesToShow = depth === "full" ? entity.notesEntries : entity.notesEntries.slice(-2);
                notesToShow.forEach((note) => { lines.push(note.content); lines.push(""); });
            }

            if (entityTasks.length > 0) {
                lines.push("#### Tasks (" + entityTasks.length + ")");
                lines.push("");
                entityTasks.forEach((task) => {
                    lines.push("##### " + task.title);
                    lines.push("- **Status**: " + task.status + " | **Category**: " + task.category);
                    if (task.dueDate) lines.push("- **Due**: " + task.dueDate);
                    if (task.expiryDate) lines.push("- **Expiry**: " + task.expiryDate);
                    if (task.owner) lines.push("- **Owner**: " + task.owner);

                    // Task contacts
                    if (task.contactIds && task.contactIds.length > 0) {
                        const taskContacts = task.contactIds.map((cid) => contactsById.get(cid)).filter(Boolean);
                        if (taskContacts.length > 0) {
                            lines.push("- **Contacts**: " + taskContacts.map((c) => c.name + (c.role ? " (" + c.role + ")" : "")).join(", "));
                        }
                    }

                    const taskPartners = getTaskPartnerNames(task);
                    if (taskPartners.length) lines.push("- **Partners**: " + taskPartners.join(", "));

                    if (depth === "full" && task.checklist && task.checklist.length > 0) {
                        lines.push("- **Checklist**:");
                        task.checklist.forEach((item) => {
                            lines.push("  - [" + (item.done ? "x" : " ") + "] " + item.text);
                        });
                    }

                    // Notes: working=latest note only, full=all notes
                    if (task.notesEntries && task.notesEntries.length > 0) {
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
                const flags = partner.qualificationFlags || {};
                lines.push("- **NDA**: " + (flags.ndaSigned ? "Yes" : "No") + " | **Evaluated**: " + (flags.evaluated ? "Yes" : "No") + " | **Approved**: " + (flags.approved ? "Yes" : "No"));
                if (depth === "full" && partner.notesEntries && partner.notesEntries.length > 0) {
                    partner.notesEntries.forEach((note) => { lines.push(""); lines.push(note.content); });
                }
                lines.push("");
            });
        }

        // Knowledge Base
        if (includeKB && depth === "full" && knowledgeBase.length > 0) {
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
        const unlinked = tasks.filter((t) => !t.entityId);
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
        store.theme = store.theme === "dark" ? "light" : "dark";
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
    }
};

window.app = app; // Expose to global scope for inline handlers
