import {readFile} from "node:fs/promises";
import {HttpError} from "../utils/HttpError.js";
import {SERVICE_DETAILS_FILE} from "../config/paths.js";
import {readJson, writeJson} from "../store/jsonStore.js";

// Stored shape: { categories: [...default catalog...], byCountry: { IN: [...], CA: [...] } }
// A country with no catalog of its own falls back to the default `categories`.
async function getStore() {
    const stored = await readJson(SERVICE_DETAILS_FILE, null);
    if (stored && Array.isArray(stored.categories)) return {byCountry: {}, ...stored};
    return {byCountry: {}, ...JSON.parse(await readFile(SERVICE_DETAILS_FILE, "utf8"))};
}

const norm = (code) => (code ? String(code).toUpperCase() : null);

export async function listCategories(country) {
    const store = await getStore();
    const own = norm(country) && store.byCountry?.[norm(country)];
    return own ?? store.categories ?? [];
}

export async function hasOwnCatalog(country) {
    const store = await getStore();
    return Boolean(norm(country) && store.byCountry?.[norm(country)]);
}

export async function saveCategories(country, categories) {
    const code = norm(country);
    if (!code) throw new HttpError(400, "A country code is required");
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
    const store = await getStore();
    store.byCountry = {...store.byCountry, [code]: categories};
    await writeJson(SERVICE_DETAILS_FILE, store);
    return categories;
}

export async function getCategory(slug, country) {
    const categories = await listCategories(country);
    const cat = categories.find((c) => c.slug === slug);
    if (!cat) throw new HttpError(404, `Service category '${slug}' not found`);
    return cat;
}

export async function getService(slug, country) {
    const categories = await listCategories(country);
    for (const cat of categories) {
        const svc = (cat.services ?? []).find((s) => s.slug === slug);
        if (svc) return svc;
    }
    throw new HttpError(404, `Service '${slug}' not found`);
}
