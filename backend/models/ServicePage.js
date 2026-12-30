
import mongoose from "mongoose";

const servicePageSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      default: "services",
      unique: true,
    },
    content: {
      type: mongoose.Schema.Types.Mixed,
      required: true,
    },
  },
  { timestamps: true }
);

export default mongoose.model("ServicePage", servicePageSchema);
