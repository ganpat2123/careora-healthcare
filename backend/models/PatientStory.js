
import mongoose from "mongoose";

const patientStorySchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },
    name: {
      type: String,
      default: "Patient Story",
      trim: true,
    },
    category: {
      type: String,
      required: true,
      trim: true,
    },
    condition: {
      type: String,
      default: "Patient Experience",
      trim: true,
    },
    excerpt: {
      type: String,
      required: true,
      trim: true,
    },
    quote: {
      type: String,
      default: "",
      trim: true,
    },
    story: {
      type: String,
      required: true,
    },
    image: {
      type: String,
      default: "",
      trim: true,
    },
    isPublished: {
      type: Boolean,
      default: true,
    },
    sortOrder: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

export default mongoose.models.PatientStory ||
  mongoose.model("PatientStory", patientStorySchema);
