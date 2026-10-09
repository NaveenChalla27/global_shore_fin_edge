// Business logic for customer reviews. New reviews are published immediately; admins can reject them later.
import {randomUUID} from "node:crypto";
import {readJson, writeJson} from "../store/jsonStore.js";
import {REVIEWS_FILE} from "../config/paths.js";
import {HttpError} from "../utils/HttpError.js";

async function readAll() {
    const data = await readJson(REVIEWS_FILE, {reviews: []});
    return Array.isArray(data.reviews) ? data.reviews : [];
}

async function writeAll(reviews) {
    await writeJson(REVIEWS_FILE, {reviews});
}

const byNewest = (a, b) => (b.createdAt ?? "").localeCompare(a.createdAt ?? "");

// Public list: approved reviews only, optionally filtered by country code.
export async function listApproved(countryCode) {
    const items = (await readAll()).filter((r) => r.status === "approved");
    const filtered = countryCode
        ? items.filter((r) => (r.country ?? "").toUpperCase() === countryCode.toUpperCase())
        : items;
    return filtered.sort(byNewest);
}

// Admin list: every review, optionally filtered by status and/or country.
export async function listAll({status, country} = {}) {
    let items = await readAll();
    if (status) items = items.filter((r) => r.status === status);
    if (country) items = items.filter((r) => (r.country ?? "").toUpperCase() === country.toUpperCase());
    return items.sort(byNewest);
}

export async function createReview(input) {
    const items = await readAll();
    const review = {
        id: randomUUID(),
        name: input.name.trim(),
        email: input.email ?? "",
        rating: input.rating,
        title: input.title ?? "",
        text: input.text.trim(),
        service: input.service ?? "",
        country: input.country?.toUpperCase() ?? null,
        status: "approved",
        createdAt: new Date().toISOString(),
    };
    items.push(review);
    await writeAll(items);
    return review;
}

export async function setStatus(id, status) {
    const items = await readAll();
    const idx = items.findIndex((r) => r.id === id);
    if (idx === -1) throw new HttpError(404, `Review '${id}' not found`);
    items[idx] = {...items[idx], status};
    await writeAll(items);
    return items[idx];
}

export async function removeReview(id) {
    const items = await readAll();
    const next = items.filter((r) => r.id !== id);
    if (next.length === items.length) throw new HttpError(404, `Review '${id}' not found`);
    await writeAll(next);
}
