import mongoose from "mongoose";

const specialityPageSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      default: "specialities",
      unique: true,
    },
    content: {
      type: mongoose.Schema.Types.Mixed,
      required: true,
    },
    details: {
      type: mongoose.Schema.Types.Mixed,
      required: true,
    },
  },
  { timestamps: true }
);

export default mongoose.model("SpecialityPage", specialityPageSchema);