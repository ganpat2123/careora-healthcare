
import express from "express";

import {
  getAdminOverview,
  getAdminEnquiries,
  getAdminEnquiryById,
  assignEnquiryDoctor,
  updateAdminEnquiryStatus,
  addAdminEnquiryRemark,
  getAdminEnquiryHistory,
  getAdminDoctors,
  createAdminDoctor,
  updateAdminDoctor,
  linkDoctorUser,
  createAdminDoctorAccount,
  getAdminUsers,
  updateAdminUser,
} from "../controllers/adminController.js";

import {
  protect,
  authorizeRoles,
} from "../middleware/authMiddleware.js";
import { uploadBannerImage } from "../middleware/uploadMiddleware.js";

const router = express.Router();

router.use(protect, authorizeRoles("admin"));

// Shared Admin image upload (reuses existing multer middleware)
router.post("/upload", uploadBannerImage.single("image"), (req, res) => {
  if (!req.file) {
    return res.status(400).json({
      success: false,
      message: "Please select an image file to upload.",
    });
  }
  return res.status(201).json({
    success: true,
    message: "Image uploaded successfully.",
    data: {
      imageUrl: `/uploads/banners/${req.file.filename}`,
      filename: req.file.filename,
    },
  });
});

router.get("/overview", getAdminOverview);

// Enquiries
router.get("/enquiries", getAdminEnquiries);
router.get("/enquiries/:id", getAdminEnquiryById);
router.patch("/enquiries/:id/assign", assignEnquiryDoctor);
router.patch("/enquiries/:id/reassign", assignEnquiryDoctor);
router.patch("/enquiries/:id/status", updateAdminEnquiryStatus);
router.post("/enquiries/:id/remarks", addAdminEnquiryRemark);
router.get("/enquiries/:id/history", getAdminEnquiryHistory);

// Doctors
router.get("/doctors", getAdminDoctors);
router.post("/doctors", createAdminDoctor);
router.patch("/doctors/:id", updateAdminDoctor);

router.post(
  "/doctors/:id/create-account",
  createAdminDoctorAccount
);

router.patch("/doctors/:id/link-user", linkDoctorUser);

// Users
router.get("/users", getAdminUsers);
router.patch("/users/:id", updateAdminUser);

export default router;
