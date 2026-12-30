
import express from "express";

import {
  createAppointment,
  getAppointments,
  cancelAppointment,
} from "../controllers/appointmentController.js";

import {
  optionalProtect,
  protect,
} from "../middleware/authMiddleware.js";

const router = express.Router();

// Guest and logged-in users can submit appointments.
router.post("/", optionalProtect, createAppointment);

// Only authenticated users can view appointments.
router.get("/", protect, getAppointments);

// Patient, Doctor and Admin can cancel according to ownership.
router.patch("/:id/cancel", protect, cancelAppointment);

export default router;
