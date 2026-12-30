
import express from "express";

import {
  getPatientStories,
  getPatientStoryById,
  createPatientStory,
  updatePatientStory,
  deletePatientStory,
  initializePatientStories,
} from "../controllers/patientStoryController.js";
import { protect, optionalProtect, authorizeRoles } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", optionalProtect, getPatientStories);
router.post("/initialize", protect, authorizeRoles("admin"), initializePatientStories);
router.get("/:id", getPatientStoryById);
router.post("/", protect, authorizeRoles("admin"), createPatientStory);
router.put("/:id", protect, authorizeRoles("admin"), updatePatientStory);
router.delete("/:id", protect, authorizeRoles("admin"), deletePatientStory);

export default router;
