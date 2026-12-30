
  import mongoose from "mongoose";

  const clinicianPageSchema = new mongoose.Schema(
    {
      key: {
        type: String,
        default: "find-clinician",
        unique: true,
      },
      content: {
        type: mongoose.Schema.Types.Mixed,
        required: true,
      },
    },
    { timestamps: true }
  );

  export default mongoose.model("ClinicianPage", clinicianPageSchema);
