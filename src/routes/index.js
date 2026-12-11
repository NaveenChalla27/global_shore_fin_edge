// Centralised route table. Add a new endpoint here, point it at a controller.
import {Router} from "express";
import * as countries from "../controllers/countryController.js";
import * as contacts from "../controllers/contactController.js";
import * as posts from "../controllers/postController.js";
import * as bookings from "../controllers/bookingController.js";
import * as testimonials from "../controllers/testimonialController.js";
import * as reviews from "../controllers/reviewController.js";
import * as serviceDetails from "../controllers/serviceDetailController.js";
import * as auth from "../controllers/authController.js";
import * as health from "../controllers/healthController.js";
import {requireAuth} from "../middleware/authMiddleware.js";

const router = Router();

// Health
router.get("/health", health.get);

// Countries
router.get("/countries", countries.list);
router.post("/countries", requireAuth, countries.create);
router.get("/countries/:code", countries.getOne);
router.put("/countries/:code", requireAuth, countries.update);
router.delete("/countries/:code", requireAuth, countries.remove);

// Nested services
router.post("/countries/:code/services", requireAuth, countries.addService);
router.put("/countries/:code/services/:key", requireAuth, countries.updateService);
router.delete("/countries/:code/services/:key", requireAuth, countries.removeService);

// Contacts
router.get("/contacts", contacts.get);
router.put("/contacts", requireAuth, contacts.update);

// Blog posts
router.get("/posts", posts.list);
router.post("/posts", requireAuth, posts.create);
router.get("/posts/:slug", posts.getOne);
router.put("/posts/:slug", requireAuth, posts.update);
router.delete("/posts/:slug", requireAuth, posts.remove);

// Testimonials
router.get("/testimonials", testimonials.list);
router.post("/testimonials", requireAuth, testimonials.create);
router.get("/testimonials/:id", testimonials.getOne);
router.put("/testimonials/:id", requireAuth, testimonials.update);
router.delete("/testimonials/:id", requireAuth, testimonials.remove);

// Reviews (public list shows approved only; moderation is admin-only)
router.get("/reviews", reviews.list);
router.post("/reviews", reviews.create);
router.get("/reviews/admin", requireAuth, reviews.listAll);
router.put("/reviews/:id/status", requireAuth, reviews.updateStatus);
router.delete("/reviews/:id", requireAuth, reviews.remove);

// --- Nested per-country routes ---
router.get("/countries/:code/reviews", reviews.list);
router.post("/countries/:code/reviews", reviews.create);
router.get("/countries/:code/contacts", contacts.get);
router.put("/countries/:code/contacts", requireAuth, contacts.update);
router.get("/countries/:code/posts", posts.list);
router.post("/countries/:code/posts", requireAuth, posts.create);
router.get("/countries/:code/testimonials", testimonials.list);
router.post("/countries/:code/testimonials", requireAuth, testimonials.create);

// Auth
router.post("/auth/login", auth.login);
router.get("/auth/me", requireAuth, auth.me);
router.post("/auth/logout", auth.logout);

// Consultation bookings (list is admin-only)
router.get("/bookings", requireAuth, bookings.list);
router.post("/bookings", bookings.create);

// Service categories and service details (read-only — served from static JSON in edge service)
router.get("/service-categories", serviceDetails.listCategories);
router.get("/service-categories/:slug", serviceDetails.getCategory);
router.get("/countries/:code/service-categories", serviceDetails.listCategories);
router.put("/countries/:code/service-categories", requireAuth, serviceDetails.saveCategories);
router.get("/services/:slug", serviceDetails.getService);

export default router;
