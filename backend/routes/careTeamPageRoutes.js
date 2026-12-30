import { Router } from "express";

import {
  getCareTeamPage,
  initializeCareTeamPage,
  updateCareTeamPage,
} from "../controllers/careTeamPageController.js";

import {
  protect,
  authorizeRoles,
} from "../middleware/authMiddleware.js";

const router = Router();

// Public page content
router.get("/", getCareTeamPage);

// Admin-only initialization and update
router.post(
  "/initialize",
  protect,
  authorizeRoles("admin"),
  initializeCareTeamPage
);

router.put(
  "/",
  protect,
  authorizeRoles("admin"),
  updateCareTeamPage
);

export default router;