
import express from "express";

import {
  getSiteSettings,
  updateSiteSettings,
} from "../controllers/siteSettingsController.js";

import {
  protect,
  authorizeRoles,
} from "../middleware/authMiddleware.js";

const router = express.Router();

// Public: Get website settings
router.get("/", getSiteSettings);

// Admin only: Update website settings
router.put(
  "/",
  protect,
  authorizeRoles("admin"),
  updateSiteSettings
);

export default router;
