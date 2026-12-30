import express from "express";
import {
  getActiveHeroBanners,
  getAllHeroBanners,
  getHeroBannerById,
  uploadHeroBannerImage,
  createHeroBanner,
  updateHeroBanner,
  toggleHeroBannerStatus,
  updateHeroBannerOrder,
  deleteHeroBanner,
} from "../controllers/heroBannerController.js";
import { protect, authorizeRoles } from "../middleware/authMiddleware.js";
import { uploadBannerImage } from "../middleware/uploadMiddleware.js";

const router = express.Router();

// Public read-only endpoint for Home page
router.get("/active", getActiveHeroBanners);

// Admin-only endpoints
router.use(protect, authorizeRoles("admin"));

router.post("/upload", uploadBannerImage.single("image"), uploadHeroBannerImage);
router.get("/", getAllHeroBanners);
router.get("/:id", getHeroBannerById);
router.post("/", createHeroBanner);
router.put("/:id", updateHeroBanner);
router.patch("/:id", updateHeroBanner);
router.patch("/:id/status", toggleHeroBannerStatus);
router.patch("/:id/order", updateHeroBannerOrder);
router.delete("/:id", deleteHeroBanner);

export default router;
