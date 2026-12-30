
import { Router } from "express";
import {
  getClinicianPage,
  initializeClinicianPage,
  updateClinicianPage,
} from "../controllers/clinicianPageController.js";
import { protect, authorizeRoles } from "../middleware/authMiddleware.js";

const router = Router();

router.get("/", getClinicianPage);
router.post("/initialize", protect, authorizeRoles("admin"), initializeClinicianPage);
router.put("/", protect, authorizeRoles("admin"), updateClinicianPage);

export default router;
