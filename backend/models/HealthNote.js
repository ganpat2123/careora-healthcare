
import mongoose from "mongoose";

const healthNoteSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    category: { type: String, required: true, trim: true },
    excerpt: { type: String, default: "" },
    content: { type: String, required: true },
    author: { type: String, default: "Bundelkhand Hospital Editorial Team" },
    readTime: { type: String, default: "5 min read" },
    image: { type: String, default: "" },
    isPublished: { type: Boolean, default: true },
    sortOrder: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export default mongoose.models.HealthNote ||
  mongoose.model("HealthNote", healthNoteSchema);
