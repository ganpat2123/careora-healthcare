
import { Router } from "express";
import {
  getAboutPage,
  createAboutPage,
  updateAboutPage,
} from "../controllers/aboutController.js";
import { protect, authorizeRoles } from "../middleware/authMiddleware.js";

const router = Router();

router.get("/", getAboutPage);
router.post("/", protect, authorizeRoles("admin"), createAboutPage);
router.put("/", protect, authorizeRoles("admin"), updateAboutPage);

export default router;
