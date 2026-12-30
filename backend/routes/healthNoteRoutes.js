
import express from "express";

import {
  getHealthNotes,
  getHealthNoteById,
  createHealthNote,
  updateHealthNote,
  deleteHealthNote,
} from "../controllers/healthNoteController.js";

import { initializeHealthNotes } from "../controllers/healthNoteController.js";
import { protect, optionalProtect, authorizeRoles } from "../middleware/authMiddleware.js";


const router = express.Router();

router.post("/initialize", protect, authorizeRoles("admin"), initializeHealthNotes);

router.get("/", optionalProtect, getHealthNotes);
router.get("/:id", getHealthNoteById);

router.post("/", protect, authorizeRoles("admin"), createHealthNote);
router.put("/:id", protect, authorizeRoles("admin"), updateHealthNote);
router.delete("/:id", protect, authorizeRoles("admin"), deleteHealthNote);

export default router;
