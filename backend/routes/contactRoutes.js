
import express from "express";

import {
  createContactMessage,
} from "../controllers/contactController.js";

import {
  getContactPage,
  updateContactPage,
  initializeContactPage,
} from "../controllers/contactPageController.js";

import {
  optionalProtect,
  protect,
  authorizeRoles,
} from "../middleware/authMiddleware.js";

const router = express.Router();

// Guest and logged-in users can submit enquiries.
router.post("/", optionalProtect, createContactMessage);

// Public contact page content.
router.get("/page", getContactPage);

// Only Admin can update or initialize contact page content.
router.put("/page", protect, authorizeRoles("admin"), updateContactPage);
router.post(
  "/page/initialize",
  protect,
  authorizeRoles("admin"),
  initializeContactPage
);

export default router;
