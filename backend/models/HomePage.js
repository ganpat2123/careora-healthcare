
import mongoose from "mongoose";

const homePageSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      default: "home",
      unique: true,
      immutable: true,
    },
  },
  {
    strict: false,
    timestamps: true,
    minimize: false,
  }
);

const HomePage = mongoose.model("HomePage", homePageSchema);

export default HomePage;
