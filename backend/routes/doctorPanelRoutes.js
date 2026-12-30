import express from "express";
import {
  getDoctorDashboard,
  getDoctorEnquiries,
  getDoctorEnquiryById,
  getDoctorAppointments,
  updateDoctorEnquiryStatus,
  addDoctorFollowUpNote,
  getDoctorProfile,
  updateDoctorProfile,
} from "../controllers/doctorPanelController.js";

import {
  protect,
  authorizeRoles,
  requireLinkedDoctor,
} from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect, authorizeRoles("doctor"), requireLinkedDoctor);

router.get("/dashboard", getDoctorDashboard);
router.get("/enquiries", getDoctorEnquiries);
router.get("/enquiries/:id", getDoctorEnquiryById);
router.get("/appointments", getDoctorAppointments);

router.patch("/enquiries/:id/status", updateDoctorEnquiryStatus);
router.post("/enquiries/:id/follow-up-notes", addDoctorFollowUpNote);

router.get("/profile", getDoctorProfile);
router.patch("/profile", updateDoctorProfile);

export default router;