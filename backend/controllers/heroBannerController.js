
import fs from "fs";
import path from "path";
import mongoose from "mongoose";
import HeroBanner from "../models/HeroBanner.js";

const toPublicImageUrl = (req, filePath) => {
  if (!filePath) return "";
  if (/^https?:\/\//i.test(filePath)) return filePath;
  return filePath;
};

const imageFields = [
  "imageUrl",
  "doctorImage1Url",
  "doctorImage2Url",
  "doctorImage3Url",
];

const parseBoolean = (value, fallback = false) => {
  if (typeof value === "boolean") return value;
  if (typeof value === "string") {
    if (value.toLowerCase() === "true") return true;
    if (value.toLowerCase() === "false") return false;
  }
  return fallback;
};

// Public: GET /api/hero-banners/active
export const getActiveHeroBanners = async (req, res, next) => {
  try {
    const banners = await HeroBanner.find({ isActive: true })
      .sort({ displayOrder: 1, createdAt: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      count: banners.length,
      data: banners.map((banner) => ({
        ...banner,
        imageUrl: toPublicImageUrl(req, banner.imageUrl),
        doctorImage1Url: toPublicImageUrl(req, banner.doctorImage1Url),
        doctorImage2Url: toPublicImageUrl(req, banner.doctorImage2Url),
        doctorImage3Url: toPublicImageUrl(req, banner.doctorImage3Url),
      })),
    });
  } catch (error) {
    next(error);
  }
};

// Admin: GET /api/hero-banners
export const getAllHeroBanners = async (req, res, next) => {
  try {
    const { search = "", status = "" } = req.query;
    const filter = {};

    if (search.trim()) {
      const regex = new RegExp(search.trim(), "i");
      filter.$or = [
        { heading: regex },
        { subheading: regex },
        { description: regex },
      ];
    }

    if (status === "active") filter.isActive = true;
    if (status === "inactive") filter.isActive = false;

    const banners = await HeroBanner.find(filter)
      .sort({ displayOrder: 1, createdAt: -1 })
      .populate("createdBy", "name email")
      .populate("updatedBy", "name email")
      .lean();

    return res.status(200).json({
      success: true,
      count: banners.length,
      data: banners,
    });
  } catch (error) {
    next(error);
  }
};

// Admin: GET /api/hero-banners/:id
export const getHeroBannerById = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid banner ID.",
      });
    }

    const banner = await HeroBanner.findById(id)
      .populate("createdBy", "name email")
      .populate("updatedBy", "name email")
      .lean();

    if (!banner) {
      return res.status(404).json({
        success: false,
        message: "Hero banner not found.",
      });
    }

    return res.status(200).json({
      success: true,
      data: {
        ...banner,
        imageUrl: toPublicImageUrl(req, banner.imageUrl),
        doctorImage1Url: toPublicImageUrl(req, banner.doctorImage1Url),
        doctorImage2Url: toPublicImageUrl(req, banner.doctorImage2Url),
        doctorImage3Url: toPublicImageUrl(req, banner.doctorImage3Url),
      },
    });
  } catch (error) {
    next(error);
  }
};

// Admin: POST /api/hero-banners/upload
// Reuse this endpoint separately for all four images.
export const uploadHeroBannerImage = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please select an image file to upload.",
      });
    }

    const fileBuffer = fs.readFileSync(req.file.path);
    const mimeType = req.file.mimetype || "image/jpeg";
    const imageUrl = `data:${mimeType};base64,${fileBuffer.toString("base64")}`;

    return res.status(201).json({
      success: true,
      message: "Image uploaded successfully.",
      data: {
        imageUrl,
        filename: req.file.filename,
        size: req.file.size,
        mimetype: mimeType,
      },
    });
  } catch (error) {
    next(error);
  }
};

// Admin: POST /api/hero-banners
export const createHeroBanner = async (req, res, next) => {
  try {
    const {
      heading,
      subheading = "",
      description = "",
      imageUrl,
      doctorImage1Url = "",
      doctorImage2Url = "",
      doctorImage3Url = "",
      buttonText = "",
      buttonUrl = "",
      secondaryButtonText = "",
      secondaryButtonUrl = "",
      emergencyPhone = "",
      trustPatients = "",
      trustRating = "",
      trustEmergency = "",
      specialistsTitle = "",
      specialistsDesc = "",
      specialistsBtnText = "",
      specialistsBtnUrl = "",
      techTitle = "",
      techDesc = "",
      techBtnText = "",
      techBtnUrl = "",
      emergencyCardTitle = "",
      emergencyCardDesc = "",
      headingHi = "",
      subheadingHi = "",
      descriptionHi = "",
      buttonTextHi = "",
      secondaryButtonTextHi = "",
      isActive = true,
      displayOrder = 0,
    } = req.body;

    if (!heading?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Banner heading is required.",
      });
    }

    if (!imageUrl?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Banner background image is required.",
      });
    }

    const parsedOrder = Number(displayOrder);

    if (!Number.isFinite(parsedOrder) || parsedOrder < 0) {
      return res.status(400).json({
        success: false,
        message: "Display order must be a non-negative number.",
      });
    }

    const banner = await HeroBanner.create({
      heading: heading.trim(),
      subheading: String(subheading).trim(),
      description: String(description).trim(),
      imageUrl: imageUrl.trim(),
      doctorImage1Url: String(doctorImage1Url).trim(),
      doctorImage2Url: String(doctorImage2Url).trim(),
      doctorImage3Url: String(doctorImage3Url).trim(),
      buttonText: String(buttonText).trim(),
      buttonUrl: String(buttonUrl).trim(),
      secondaryButtonText: String(secondaryButtonText).trim(),
      secondaryButtonUrl: String(secondaryButtonUrl).trim(),
      emergencyPhone: String(emergencyPhone).trim(),
      trustPatients: String(trustPatients).trim(),
      trustRating: String(trustRating).trim(),
      trustEmergency: String(trustEmergency).trim(),
      specialistsTitle: String(specialistsTitle).trim(),
      specialistsDesc: String(specialistsDesc).trim(),
      specialistsBtnText: String(specialistsBtnText).trim(),
      specialistsBtnUrl: String(specialistsBtnUrl).trim(),
      techTitle: String(techTitle).trim(),
      techDesc: String(techDesc).trim(),
      techBtnText: String(techBtnText).trim(),
      techBtnUrl: String(techBtnUrl).trim(),
      emergencyCardTitle: String(emergencyCardTitle).trim(),
      emergencyCardDesc: String(emergencyCardDesc).trim(),
      headingHi: String(headingHi).trim(),
      subheadingHi: String(subheadingHi).trim(),
      descriptionHi: String(descriptionHi).trim(),
      buttonTextHi: String(buttonTextHi).trim(),
      secondaryButtonTextHi: String(secondaryButtonTextHi).trim(),
      isActive: parseBoolean(isActive, true),
      displayOrder: parsedOrder,
      createdBy: req.user._id,
      updatedBy: req.user._id,
    });

    return res.status(201).json({
      success: true,
      message: "Hero banner created successfully.",
      data: banner,
    });
  } catch (error) {
    next(error);
  }
};

// Admin: PUT/PATCH /api/hero-banners/:id
export const updateHeroBanner = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid banner ID.",
      });
    }

    const existing = await HeroBanner.findById(id);

    if (!existing) {
      return res.status(404).json({
        success: false,
        message: "Hero banner not found.",
      });
    }

    const allowedFields = [
      "heading",
      "subheading",
      "description",
      "imageUrl",
      "doctorImage1Url",
      "doctorImage2Url",
      "doctorImage3Url",
      "buttonText",
      "buttonUrl",
      "secondaryButtonText",
      "secondaryButtonUrl",
      "emergencyPhone",
      "trustPatients",
      "trustRating",
      "trustEmergency",
      "specialistsTitle",
      "specialistsDesc",
      "specialistsBtnText",
      "specialistsBtnUrl",
      "techTitle",
      "techDesc",
      "techBtnText",
      "techBtnUrl",
      "emergencyCardTitle",
      "emergencyCardDesc",
      "headingHi",
      "subheadingHi",
      "descriptionHi",
      "buttonTextHi",
      "secondaryButtonTextHi",
      "isActive",
      "displayOrder",
    ];

    const updates = {
      updatedBy: req.user._id,
    };

    for (const field of allowedFields) {
      if (req.body[field] === undefined) continue;

      if (field === "heading" && !String(req.body[field]).trim()) {
        return res.status(400).json({
          success: false,
          message: "Banner heading cannot be empty.",
        });
      }

      if (
        field === "imageUrl" &&
        !String(req.body[field]).trim()
      ) {
        return res.status(400).json({
          success: false,
          message: "Banner background image cannot be empty.",
        });
      }

      if (field === "displayOrder") {
        const order = Number(req.body[field]);

        if (!Number.isFinite(order) || order < 0) {
          return res.status(400).json({
            success: false,
            message: "Display order must be a non-negative number.",
          });
        }

        updates[field] = order;
      } else if (field === "isActive") {
        updates[field] = parseBoolean(
          req.body[field],
          existing.isActive
        );
      } else {
        updates[field] = String(req.body[field]).trim();
      }
    }

    const updated = await HeroBanner.findByIdAndUpdate(
      id,
      { $set: updates },
      { returnDocument: "after", runValidators: true }
    );

    return res.status(200).json({
      success: true,
      message: "Hero banner updated successfully.",
      data: updated,
    });
  } catch (error) {
    next(error);
  }
};

// Admin: PATCH /api/hero-banners/:id/status
export const toggleHeroBannerStatus = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid banner ID.",
      });
    }

    const banner = await HeroBanner.findById(id);

    if (!banner) {
      return res.status(404).json({
        success: false,
        message: "Hero banner not found.",
      });
    }

    const nextStatus =
      typeof req.body.isActive === "boolean"
        ? req.body.isActive
        : !banner.isActive;

    banner.isActive = nextStatus;
    banner.updatedBy = req.user._id;

    await banner.save();

    return res.status(200).json({
      success: true,
      message: `Hero banner ${
        nextStatus ? "activated" : "deactivated"
      } successfully.`,
      data: banner,
    });
  } catch (error) {
    next(error);
  }
};

// Admin: PATCH /api/hero-banners/:id/order
export const updateHeroBannerOrder = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid banner ID.",
      });
    }

    const order = Number(req.body.displayOrder);

    if (!Number.isFinite(order) || order < 0) {
      return res.status(400).json({
        success: false,
        message: "Display order must be a non-negative number.",
      });
    }

    const banner = await HeroBanner.findByIdAndUpdate(
      id,
      {
        $set: {
          displayOrder: order,
          updatedBy: req.user._id,
        },
      },
      { returnDocument: "after", runValidators: true }
    );

    if (!banner) {
      return res.status(404).json({
        success: false,
        message: "Hero banner not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Display order updated successfully.",
      data: banner,
    });
  } catch (error) {
    next(error);
  }
};

// Admin: DELETE /api/hero-banners/:id
export const deleteHeroBanner = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid banner ID.",
      });
    }

    const banner = await HeroBanner.findById(id);

    if (!banner) {
      return res.status(404).json({
        success: false,
        message: "Hero banner not found.",
      });
    }

    // Remove only image files owned by this banner.
    // Duplicate paths are handled only once.
    const localPaths = new Set(
      imageFields
        .map((field) => banner[field])
        .filter(
          (url) =>
            typeof url === "string" &&
            url.startsWith("/uploads/banners/")
        )
    );

    await HeroBanner.deleteOne({ _id: id });

    for (const imageUrl of localPaths) {
      const filePath = path.resolve(
        process.cwd(),
        imageUrl.replace(/^\//, "")
      );

      if (fs.existsSync(filePath)) {
        fs.unlink(filePath, (error) => {
          if (error) {
            console.error("Banner image cleanup failed:", error);
          }
        });
      }
    }

    return res.status(200).json({
      success: true,
      message: "Hero banner deleted successfully.",
    });
  } catch (error) {
    next(error);
  }
};
