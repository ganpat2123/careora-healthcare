import express from "express";

import {
  getSpecialities,
  getSpecialityById,
  createSpecialities,
  updateSpecialities,
} from "../controllers/specialityController.js";

import {
  protect,
  authorizeRoles,
} from "../middleware/authMiddleware.js";

const router = express.Router();

// Public APIs
router.get("/", getSpecialities);
router.get("/:id", getSpecialityById);

// Admin APIs
router.post("/", protect, authorizeRoles("admin"), createSpecialities);
router.put("/", protect, authorizeRoles("admin"), updateSpecialities);

export default router;