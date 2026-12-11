import * as svc from "../services/serviceDetailService.js";
import {asyncHandler} from "../utils/asyncHandler.js";

const countryOf = (req) => req.params.code ?? req.query.country ?? null;

// GET /api/service-categories?country=IN  (falls back to the default catalog)
export const listCategories = asyncHandler(async (req, res) => {
    const country = countryOf(req);
    res.json({categories: await svc.listCategories(country), custom: await svc.hasOwnCatalog(country)});
});

// PUT /api/countries/IN/service-categories  (admin)
export const saveCategories = asyncHandler(async (req, res) => {
    res.json({categories: await svc.saveCategories(countryOf(req), req.body.categories), custom: true});
});

export const getCategory = asyncHandler(async (req, res) => {
    res.json(await svc.getCategory(req.params.slug, countryOf(req)));
});

export const getService = asyncHandler(async (req, res) => {
    res.json(await svc.getService(req.params.slug, countryOf(req)));
});
