import {readFile} from "node:fs/promises";
import {HttpError} from "../utils/HttpError.js";
import {SERVICE_DETAILS_FILE} from "../config/paths.js";
import {readJson, writeJson} from "../store/jsonStore.js";

// Stored in the same store as everything else (MongoDB or local file).
// Falls back to the bundled JSON until the first admin save.
async function getStore() {
    const stored = await readJson(SERVICE_DETAILS_FILE, null);
    if (stored && Array.isArray(stored.categories)) return stored;
    return JSON.parse(await readFile(SERVICE_DETAILS_FILE, "utf8"));
}

export async function listCategories() {
    const store = await getStore();
    return store.categories ?? [];
}

export async function saveCategories(categories) {
    if (!Array.isArray(categories)) throw new HttpError(400, "'categories' must be an array");
    const slugs = new Set();
    for (const c of categories) {
        if (!c?.slug || !c?.name) throw new HttpError(400, "Every category needs a slug and a name");
        for (const s of c.services ?? []) {
            if (!s?.slug || !s?.name) throw new HttpError(400, "Every service needs a slug and a name");
            if (slugs.has(s.slug)) throw new HttpError(400, `Duplicate service slug '${s.slug}'`);
            slugs.add(s.slug);
        }
    }
    await writeJson(SERVICE_DETAILS_FILE, {categories});
    return categories;
}

export async function getCategory(slug) {
    const categories = await listCategories();
    const cat = categories.find((c) => c.slug === slug);
    if (!cat) throw new HttpError(404, `Service category '${slug}' not found`);
    return cat;
}

export async function getService(slug) {
    const categories = await listCategories();
    for (const cat of categories) {
        const svc = (cat.services ?? []).find((s) => s.slug === slug);
        if (svc) return svc;
    }
    throw new HttpError(404, `Service '${slug}' not found`);
}
