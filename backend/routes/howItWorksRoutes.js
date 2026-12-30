import { Router } from "express";

import {
  getHowItWorksPage,
  initializeHowItWorksPage,
  updateHowItWorksPage,
} from "../controllers/howItWorksController.js";
import { protect, authorizeRoles } from "../middleware/authMiddleware.js";

const router = Router();

router.get("/", getHowItWorksPage);
router.post("/initialize", protect, authorizeRoles("admin"), initializeHowItWorksPage);
router.put("/", protect, authorizeRoles("admin"), updateHowItWorksPage);

export default router;