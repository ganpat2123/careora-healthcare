
import { Router } from "express";

import {
  getServicePage,
  getServiceById,
  createServicePage,
  updateServicePage,
  initializeServiceDetails,
} from "../controllers/serviceController.js";
import { protect, authorizeRoles } from "../middleware/authMiddleware.js";

const router = Router();

router.get("/", getServicePage);
router.post("/initialize-details", protect, authorizeRoles("admin"), initializeServiceDetails);
router.post("/", protect, authorizeRoles("admin"), createServicePage);
router.put("/", protect, authorizeRoles("admin"), updateServicePage);
router.get("/:id", getServiceById);

export default router;
