import mongoose from "mongoose";

const howItWorksPageSchema = new mongoose.Schema(
  {
    key: { type: String, default: "how-it-works", unique: true },
    content: { type: mongoose.Schema.Types.Mixed, required: true },
  },
  { timestamps: true }
);

export default mongoose.model("HowItWorksPage", howItWorksPageSchema);