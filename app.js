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
    entities: [
        { id: "e1", name: "وزارة المالية" },
        { id: "e2", name: "وزارة الاتصالات" }
    ],
    partners: [
        { id: "p1", name: "شركة الحلول المتقدمة", tags: ["consulting", "software"] },
        { id: "p2", name: "مايكروسوفت", tags: ["software", "data", "cloud"] }
    ],
    tasks: [],
    sectors: CANONICAL_SECTORS.map((sector) => ({ key: sector.key, label: sector.label })),
    assignments: [],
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

    if (!store.theme) store.theme = "light";
    document.documentElement.setAttribute("data-theme", store.theme);
}

function saveData() {
    ensureStoreShape();
    localStorage.setItem("tracker_data", JSON.stringify(store));
    renderAll();
}

// --- UUID Gen ---
function generateId() {
    return Math.random().toString(36).substr(2, 9);
}

function generateAssignmentId() {
    return `asg_${generateId()}`;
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

function ensureStoreShape() {
    if (!Array.isArray(store.entities)) store.entities = [];
    if (!Array.isArray(store.partners)) store.partners = [];
    if (!Array.isArray(store.tasks)) store.tasks = [];
    if (!Array.isArray(store.sectors)) store.sectors = [];
    if (!Array.isArray(store.assignments)) store.assignments = [];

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
            id: entity.id || generateId(),
            name: entity.name || "جهة بدون اسم"
        }));

    store.partners = store.partners
        .filter(Boolean)
        .map((partner) => ({
            ...partner,
            id: partner.id || generateId(),
            name: partner.name || "شريك بدون اسم",
            tags: Array.isArray(partner.tags) ? partner.tags : []
        }));

    store.tasks = store.tasks
        .filter(Boolean)
        .map((task) => ({
            ...task,
            id: task.id || generateId(),
            tags: Array.isArray(task.tags) ? task.tags : [],
            checklist: Array.isArray(task.checklist) ? task.checklist : []
        }));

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
document.addEventListener("DOMContentLoaded", () => {
    loadData();
    setupEventListeners();
    renderAll();
});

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

    // Global Search
    document.getElementById("global-search").addEventListener("input", () => {
        renderViews();
    });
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
        .map(
            (entity) => `
        <li onclick="app.setFilter('entity', '${entity.id}')" class="${
                currentFilter.entityId === entity.id ? "active-filter" : ""
            }">
            <span>${escapeHtml(entity.name)}</span>
            <i class="ph ph-buildings"></i>
        </li>
    `
        )
        .join("");

    const partnersList = document.getElementById("partners-list");
    partnersList.innerHTML = store.partners
        .map(
            (partner) => `
        <li onclick="app.setFilter('partner', '${partner.id}')" class="${
                currentFilter.partnerId === partner.id ? "active-filter" : ""
            }">
            <span>${escapeHtml(partner.name)}</span>
            <i class="ph ph-handshake"></i>
        </li>
    `
        )
        .join("");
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
        columnElement.innerHTML = `
            <div class="kanban-header" style="border-top: 4px solid ${column.color}; border-radius: 8px 8px 0 0;">
                <h3>${column.title} <span class="count-badge">${columnTasks.length}</span></h3>
            </div>
            <div class="kanban-cards" data-status="${column.id}" ondragover="app.allowDrop(event)" ondrop="app.drop(event)">
                ${columnTasks.map((task) => generateCardHtml(task)).join("")}
            </div>
        `;
        board.appendChild(columnElement);
    });
}

function generateCardHtml(task) {
    const entity = getEntityName(task.entityId);
    const partnerNames = getTaskPartnerNames(task);
    const sectors = getTaskSectorKeys(task).map((key) => getSectorLabel(key));

    let badges = `<span class="badge category">${escapeHtml(task.category || "Task")}</span>`;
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

    sectors.forEach((label) => {
        badges += `<span class="badge tag badge-sector"><i class="ph ph-grid-four"></i> ${escapeHtml(label)}</span>`;
    });

    return `
        <div class="task-card" draggable="true" ondragstart="app.drag(event, '${task.id}')" onclick="app.openTaskModal('${task.id}')">
            <div class="card-header">
                <div class="card-title">${escapeHtml(task.title)}</div>
            </div>
            <div class="card-badges" style="margin-top:0.5rem;">
                ${badges}
            </div>
            <div class="card-footer">
                <div class="card-meta">
                    <i class="ph ph-user"></i> ${escapeHtml(task.owner || "غير محدد")}
                </div>
                ${
                    task.dueDate
                        ? `<div class="card-meta"><i class="ph ph-calendar"></i> ${escapeHtml(task.dueDate)}</div>`
                        : ""
                }
            </div>
        </div>
    `;
}

function renderList(tasks) {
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
        syncTaskPrimaryPartnerField(assignment.taskId);
        saveData();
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

    openTaskModal: (taskId = null) => {
        document.getElementById("task-modal").classList.add("active");
        const form = document.getElementById("task-form");
        form.reset();
        app.currentChecklist = [];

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
            app.currentChecklist = [...(task.checklist || [])];
        } else {
            // New
            document.getElementById("modal-title").innerText = "إضافة عنصر جديد";
            document.getElementById("btn-delete-task").style.display = "none";
            document.getElementById("task-id").value = "";
            document.getElementById("task-status").value = "Now";
            document.getElementById("task-tags").value = "";
        }

        app.renderChecklistUI();
    },

    saveTask: () => {
        const title = document.getElementById("task-title").value;
        if (!title) return alert("يرجى إدخال العنوان");

        const id = document.getElementById("task-id").value || generateId();
        const tags = document
            .getElementById("task-tags")
            .value.split(",")
            .map((item) => item.trim())
            .filter(Boolean);

        const newTask = {
            id,
            title,
            category: document.getElementById("task-category").value,
            status: document.getElementById("task-status").value,
            entityId: document.getElementById("task-entity").value,
            partnerId: document.getElementById("task-partner").value,
            dueDate: document.getElementById("task-due-date").value,
            followUp: document.getElementById("task-follow-up").value,
            owner: document.getElementById("task-owner").value,
            notes: document.getElementById("task-notes").value,
            tags,
            links: document.getElementById("task-links").value,
            checklist: app.currentChecklist,
            updatedAt: new Date().toISOString()
        };

        getSectorKeysFromTags(tags, { includeGeneral: true, register: true });

        const existingIndex = store.tasks.findIndex((task) => task.id === id);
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

        document.getElementById("task-modal").classList.remove("active");
        saveData();
    },

    deleteCurrentTask: () => {
        if (confirm("هل أنت متأكد من حذف هذا العنصر؟")) {
            const id = document.getElementById("task-id").value;
            store.tasks = store.tasks.filter((task) => task.id !== id);
            store.assignments = store.assignments.filter((assignment) => assignment.taskId !== id);
            document.getElementById("task-modal").classList.remove("active");
            saveData();
        }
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
        document.getElementById("simple-modal").classList.add("active");
        document.getElementById("simple-modal-title").innerText = "إضافة وزارة / جهة جديدة";
        document.getElementById("simple-modal-type").value = "entity";
        document.getElementById("simple-modal-name").value = "";
        document.getElementById("simple-modal-tags").value = "";
    },

    openPartnerModal: () => {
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
            store.entities.push({ id: generateId(), name: value, tags });
        } else {
            store.partners.push({ id: generateId(), name: value, tags });
            getSectorKeysFromTags(tags, { includeGeneral: false, register: true });
        }

        document.getElementById("simple-modal").classList.remove("active");
        saveData();
    },

    // Templates
    createFromTemplate: (type) => {
        app.openTaskModal();

        if (type === "nda") {
            document.getElementById("task-title").value = "توقيع اتفاقية NDA مع ";
            document.getElementById("task-category").value = "Agreement";
            app.currentChecklist = [
                { text: "إرسال مسودة NDA", done: false },
                { text: "مراجعة قانونية للملاحظات", done: false },
                { text: "التوقيع والختم", done: false },
                { text: "حفظ النسخة في الأرشيف", done: false }
            ];
        } else if (type === "mou") {
            document.getElementById("task-title").value = "صياغة مذكرة تفاهم (MOU)";
            document.getElementById("task-category").value = "Agreement";
            app.currentChecklist = [
                { text: "تحديد نطاق التعاون (Scope)", done: false },
                { text: "اعتماد المسودة داخلياً", done: false },
                { text: "مشاركة المسودة مع الشريك", done: false },
                { text: "الإعداد لمراسم التوقيع", done: false }
            ];
        } else if (type === "offer") {
            document.getElementById("task-title").value = "تقييم العرض المالي والفني مقدم من ";
            document.getElementById("task-category").value = "Task";
            app.currentChecklist = [
                { text: "استلام العرض", done: false },
                { text: "التقييم الفني", done: false },
                { text: "التقييم المالي", done: false },
                { text: "إعداد التوصية النهائية", done: false }
            ];
        } else if (type === "visit") {
            document.getElementById("task-title").value = "زيارة ميدانية لمقر ";
            document.getElementById("task-category").value = "Visit";
            app.currentChecklist = [
                { text: "تحديد وقت وتاريخ الزيارة", done: false },
                { text: "تجهيز أجندة الزيارة", done: false },
                { text: "إرسال الترحيب/التأكيد", done: false },
                { text: "كتابة تقرير ومخرجات الزيارة", done: false }
            ];
        } else if (type === "meeting") {
            document.getElementById("task-title").value = "اجتماع لمناقشة ";
            document.getElementById("task-category").value = "Meeting";
            app.currentChecklist = [
                { text: "إرسال الدعوة (Calendar)", done: false },
                { text: "إعداد العرض التقديمي", done: false },
                { text: "كتابة محضر الاجتماع (MoM)", done: false },
                { text: "متابعة المهام الناتجة", done: false }
            ];
        }

        app.renderChecklistUI();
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

                // Smart Merge: Entities
                imported.entities.forEach((entity) => {
                    const exists = store.entities.find(
                        (item) => item.id === entity.id || item.name === entity.name
                    );
                    if (!exists) store.entities.push(entity);
                });

                // Smart Merge: Partners
                imported.partners.forEach((partner) => {
                    const exists = store.partners.find(
                        (item) => item.id === partner.id || item.name === partner.name
                    );
                    if (!exists) store.partners.push(partner);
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
                        }
                    } else {
                        store.tasks.push(task);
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
                        }
                    });
                }

                ensureStoreShape();
                saveData();
                alert("تم الاستيراد والمزامنة بنجاح! (تم دمج التحديثات الذكية)");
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
