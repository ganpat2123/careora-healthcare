
import mongoose from "mongoose";

const availableSlotSchema = new mongoose.Schema(
  {
    date: {
      type: String,
      required: true,
    },
    time: {
      type: String,
      required: true,
    },
  },
  { _id: false }
);

const doctorSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    specialty: {
      type: String,
      required: true,
      trim: true,
    },
    department: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Department",
      default: null,
    },
    bio: {
      type: String,
      default: "",
    },
    qualifications: {
      type: String,
      default: "",
    },
    experience: {
      type: String,
      default: "",
    },
    location: {
      type: String,
      default: "",
    },
    consultationDetails: {
      type: String,
      default: "",
    },
    imageUrl: {
      type: String,
      default: "",
    },
    doctorImage: {
      type: String,
      default: "",
    },
    available: {
      type: Boolean,
      default: false,
    },
    availableSlots: {
      type: [availableSlotSchema],
      default: [],
    },
    showOnCareTeam: {
      type: Boolean,
      default: true,
    },
    careTeamOrder: {
      type: Number,
      default: 0,
      min: 0,
    },
    active: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

const Doctor =
  mongoose.models.Doctor ||
  mongoose.model("Doctor", doctorSchema);

export default Doctor;
