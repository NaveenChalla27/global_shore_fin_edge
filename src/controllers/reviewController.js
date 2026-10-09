// HTTP layer for /api/reviews.
import * as svc from "../services/reviewService.js";
import {asyncHandler} from "../utils/asyncHandler.js";

// GET /api/reviews?country=US  OR  GET /api/countries/US/reviews  (approved only)
export const list = asyncHandler(async (req, res) => {
    const country = (req.params.code ?? req.query.country)?.toUpperCase() ?? null;
    res.json({reviews: await svc.listApproved(country)});
});

// POST /api/reviews  OR  POST /api/countries/US/reviews
export const create = asyncHandler(async (req, res) => {
    const country = req.params.code?.toUpperCase() ?? req.body.country ?? null;
    res.status(201).json(await svc.createReview({...req.body, country}));
});

// --- Admin ---
export const listAll = asyncHandler(async (req, res) => {
    res.json({reviews: await svc.listAll({status: req.query.status, country: req.query.country})});
});

export const updateStatus = asyncHandler(async (req, res) => {
    res.json(await svc.setStatus(req.params.id, req.body.status));
});

export const remove = asyncHandler(async (req, res) => {
    await svc.removeReview(req.params.id);
    res.status(204).end();
});
