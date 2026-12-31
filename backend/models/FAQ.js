
import mongoose from "mongoose";

const faqSchema = new mongoose.Schema(
  {
    question: {
      type: String,
      required: true,
      trim: true,
    },
    questionHi: {
      type: String,
      default: "",
      trim: true,
    },
    answer: {
      type: String,
      required: true,
      trim: true,
    },
    answerHi: {
      type: String,
      default: "",
      trim: true,
    },
    category: {
      type: String,
      required: true,
      trim: true,
    },
    categoryHi: {
      type: String,
      default: "",
      trim: true,
    },
    sortOrder: {
      type: Number,
      default: 0,
    },
    isPublished: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

export default mongoose.models.FAQ ||
  mongoose.model("FAQ", faqSchema);
