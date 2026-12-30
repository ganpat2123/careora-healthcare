
import express from "express";

import {
  getFAQs,
  createFAQ,
  updateFAQ,
  deleteFAQ,
  initializeFAQs,
} from "../controllers/faqController.js";
import { protect, optionalProtect, authorizeRoles } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", optionalProtect, getFAQs);
router.post("/initialize", protect, authorizeRoles("admin"), initializeFAQs);
router.post("/", protect, authorizeRoles("admin"), createFAQ);
router.put("/:id", protect, authorizeRoles("admin"), updateFAQ);
router.delete("/:id", protect, authorizeRoles("admin"), deleteFAQ);

export default router;
