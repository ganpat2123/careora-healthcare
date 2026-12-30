
import mongoose from "mongoose";

const careTeamPageSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      default: "care-team",
      unique: true,
    },
    content: {
      type: mongoose.Schema.Types.Mixed,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

const CareTeamPage = mongoose.model(
  "CareTeamPage",
  careTeamPageSchema
);

export default CareTeamPage;