
import { Router } from "express";
import {
  getHomePage,
  createHomePage,
  updateHomePage,
} from "../controllers/homeController.js";
import { protect, authorizeRoles } from "../middleware/authMiddleware.js";

const router = Router();

router.get("/", getHomePage);
router.post("/", protect, authorizeRoles("admin"), createHomePage);
router.put("/", protect, authorizeRoles("admin"), updateHomePage);

export default router;
