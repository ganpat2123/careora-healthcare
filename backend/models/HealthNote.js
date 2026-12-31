
import mongoose from "mongoose";

const healthNoteSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    titleHi: { type: String, default: "", trim: true },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    category: { type: String, required: true, trim: true },
    categoryHi: { type: String, default: "", trim: true },
    excerpt: { type: String, default: "" },
    excerptHi: { type: String, default: "" },
    content: { type: String, required: true },
    contentHi: { type: String, default: "" },
    author: { type: String, default: "Bundelkhand Hospital Editorial Team" },
    authorHi: { type: String, default: "" },
    readTime: { type: String, default: "5 min read" },
    readTimeHi: { type: String, default: "" },
    image: { type: String, default: "" },
    isPublished: { type: Boolean, default: true },
    sortOrder: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export default mongoose.models.HealthNote ||
  mongoose.model("HealthNote", healthNoteSchema);
