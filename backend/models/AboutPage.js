
import mongoose from "mongoose";

const aboutPageSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      default: "about",
      unique: true,
    },
    content: {
      type: mongoose.Schema.Types.Mixed,
      required: true,
    },
  },
  { timestamps: true }
);

export default mongoose.model("AboutPage", aboutPageSchema);
