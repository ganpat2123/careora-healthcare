
import mongoose from "mongoose";

const heroBannerSchema = new mongoose.Schema(
  {
    heading: {
      type: String,
      required: [true, "Heading is required."],
      trim: true,
      maxlength: [160, "Heading cannot exceed 160 characters."],
    },
    subheading: {
      type: String,
      default: "",
      trim: true,
      maxlength: [200, "Subheading cannot exceed 200 characters."],
    },
    description: {
      type: String,
      default: "",
      trim: true,
      maxlength: [600, "Description cannot exceed 600 characters."],
    },

    // Hero background image
    imageUrl: {
      type: String,
      required: [true, "Banner image is required."],
      trim: true,
    },

    // Three independently managed doctor images
    doctorImage1Url: {
      type: String,
      default: "",
      trim: true,
    },
    doctorImage2Url: {
      type: String,
      default: "",
      trim: true,
    },
    doctorImage3Url: {
      type: String,
      default: "",
      trim: true,
    },

    buttonText: {
      type: String,
      default: "",
      trim: true,
      maxlength: [80, "Button text cannot exceed 80 characters."],
    },
    buttonUrl: {
      type: String,
      default: "",
      trim: true,
      maxlength: [300, "Button URL cannot exceed 300 characters."],
    },
    secondaryButtonText: { type: String, default: "", trim: true, maxlength: 80 },
    secondaryButtonUrl: { type: String, default: "", trim: true, maxlength: 300 },
    emergencyPhone: { type: String, default: "", trim: true, maxlength: 40 },
    trustPatients: { type: String, default: "", trim: true, maxlength: 80 },
    trustRating: { type: String, default: "", trim: true, maxlength: 80 },
    trustEmergency: { type: String, default: "", trim: true, maxlength: 80 },
    specialistsTitle: { type: String, default: "", trim: true, maxlength: 100 },
    specialistsDesc: { type: String, default: "", trim: true, maxlength: 220 },
    specialistsBtnText: { type: String, default: "", trim: true, maxlength: 60 },
    specialistsBtnUrl: { type: String, default: "", trim: true, maxlength: 200 },
    techTitle: { type: String, default: "", trim: true, maxlength: 100 },
    techDesc: { type: String, default: "", trim: true, maxlength: 220 },
    techBtnText: { type: String, default: "", trim: true, maxlength: 60 },
    techBtnUrl: { type: String, default: "", trim: true, maxlength: 200 },
    emergencyCardTitle: { type: String, default: "", trim: true, maxlength: 100 },
    emergencyCardDesc: { type: String, default: "", trim: true, maxlength: 220 },
    headingHi: { type: String, default: "", trim: true, maxlength: 200 },
    subheadingHi: { type: String, default: "", trim: true, maxlength: 240 },
    descriptionHi: { type: String, default: "", trim: true, maxlength: 800 },
    buttonTextHi: { type: String, default: "", trim: true, maxlength: 120 },
    secondaryButtonTextHi: { type: String, default: "", trim: true, maxlength: 120 },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
    displayOrder: {
      type: Number,
      default: 0,
      min: [0, "Display order must be 0 or greater."],
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
  },
  { timestamps: true }
);

heroBannerSchema.index({ isActive: 1, displayOrder: 1, createdAt: -1 });

const HeroBanner =
  mongoose.models.HeroBanner || mongoose.model("HeroBanner", heroBannerSchema);

export default HeroBanner;
