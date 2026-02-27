#!/usr/bin/env node

import fs from "node:fs/promises";
import path from "node:path";
import process from "node:process";

const ROOT = path.resolve(process.cwd());
const ENV_PATH = path.join(ROOT, ".env.example");
const INITIAL_DATA_PATH = path.join(ROOT, "data", "initial_data.json");
const NEW_PARTNERS_PATH = path.join(ROOT, "data", "new_partners.json");

const CANONICAL_SECTORS = [
    { key: "general", label: "عام" },
    { key: "consulting", label: "استشارات" },
    { key: "planning", label: "تخطيط" },
    { key: "strategy", label: "استراتيجية" },
    { key: "infra", label: "بنية تحتية" },
    { key: "network", label: "شبكات" },
    { key: "electricity", label: "كهرباء" },
    { key: "software", label: "برمجيات" },
    { key: "web", label: "تطوير ويب" },
    { key: "mobile", label: "تطبيقات" },
    { key: "erp", label: "ERP" },
    { key: "data", label: "بيانات" },
    { key: "ocr", label: "OCR" },
    { key: "archiving", label: "أرشفة" },
    { key: "security", label: "أمن" },
    { key: "operations", label: "تشغيل" },
    { key: "recruiting", label: "توظيف" },
    { key: "lms", label: "LMS" },
    { key: "digital-transformation", label: "تحول رقمي" }
];

function parseEnv(content) {
    const env = {};
    for (const rawLine of content.split(/\r?\n/)) {
        const line = rawLine.trim();
        if (!line || line.startsWith("#") || !line.includes("=")) continue;
        const idx = line.indexOf("=");
        const key = line.slice(0, idx).trim();
        const value = line.slice(idx + 1).trim();
        env[key] = value;
    }
    return env;
}

function chunk(items, size = 200) {
    const out = [];
    for (let i = 0; i < items.length; i += size) {
        out.push(items.slice(i, i + size));
    }
    return out;
}

function normalizeEntity(entity) {
    const now = new Date().toISOString();
    return {
        id: entity.id,
        name: entity.name || "جهة بدون اسم",
        tags: Array.isArray(entity.tags) ? entity.tags : [],
        created_at: entity.createdAt || now,
        updated_at: entity.updatedAt || now
    };
}

function normalizePartner(partner) {
    const now = new Date().toISOString();
    return {
        id: partner.id,
        name: partner.name || "شريك بدون اسم",
        tags: Array.isArray(partner.tags) ? partner.tags : [],
        capabilities: Array.isArray(partner.capabilities) ? partner.capabilities : [],
        created_at: partner.createdAt || now,
        updated_at: partner.updatedAt || now
    };
}

function normalizeTask(task) {
    const now = new Date().toISOString();
    return {
        id: task.id,
        title: task.title || "بدون عنوان",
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
        created_at: task.createdAt || now,
        updated_at: task.updatedAt || now
    };
}

function normalizeSector(sector) {
    const now = new Date().toISOString();
    return {
        key: sector.key,
        label: sector.label,
        created_at: now,
        updated_at: now
    };
}

async function upsertRows({ url, serviceRoleKey, table, rows, key }) {
    if (!rows.length) return;
    const endpoint = `${url}/rest/v1/${table}?on_conflict=${encodeURIComponent(key)}`;

    for (const batch of chunk(rows, 200)) {
        const res = await fetch(endpoint, {
            method: "POST",
            headers: {
                apikey: serviceRoleKey,
                Authorization: `Bearer ${serviceRoleKey}`,
                "Content-Type": "application/json",
                Prefer: "resolution=merge-duplicates,return=minimal"
            },
            body: JSON.stringify(batch)
        });

        if (!res.ok) {
            const body = await res.text();
            throw new Error(`Upsert failed for ${table} (${res.status}): ${body}`);
        }
    }
}

async function main() {
    const envRaw = await fs.readFile(ENV_PATH, "utf8");
    const env = parseEnv(envRaw);

    const url = env.SUPABASE_URL;
    const serviceRoleKey = env.SUPABASE_SERVICE_ROLE_KEY;

    if (!url || !serviceRoleKey) {
        throw new Error("Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.example");
    }

    const initialData = JSON.parse(await fs.readFile(INITIAL_DATA_PATH, "utf8"));
    const newPartnersData = JSON.parse(await fs.readFile(NEW_PARTNERS_PATH, "utf8"));

    const entities = (initialData.entities || []).map(normalizeEntity);
    const tasks = (initialData.tasks || []).map(normalizeTask);

    const partnerMap = new Map();
    for (const partner of initialData.partners || []) {
        if (!partner || !partner.id) continue;
        partnerMap.set(partner.id, normalizePartner(partner));
    }
    for (const partner of newPartnersData.partners || []) {
        if (!partner || !partner.id) continue;
        partnerMap.set(partner.id, normalizePartner(partner));
    }

    const partners = Array.from(partnerMap.values());
    const sectors = CANONICAL_SECTORS.map(normalizeSector);

    await upsertRows({ url, serviceRoleKey, table: "entities", rows: entities, key: "id" });
    await upsertRows({ url, serviceRoleKey, table: "partners", rows: partners, key: "id" });
    await upsertRows({ url, serviceRoleKey, table: "sectors", rows: sectors, key: "key" });
    await upsertRows({ url, serviceRoleKey, table: "tasks", rows: tasks, key: "id" });

    console.log(
        JSON.stringify(
            {
                success: true,
                upserted: {
                    entities: entities.length,
                    partners: partners.length,
                    sectors: sectors.length,
                    tasks: tasks.length
                }
            },
            null,
            2
        )
    );
}

main().catch((error) => {
    console.error(error.message);
    process.exit(1);
});
