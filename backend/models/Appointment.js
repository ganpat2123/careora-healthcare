
import mongoose from "mongoose";

export const ENQUIRY_STATUSES = [
  "New",
  "Assigned",
  "Contacted",
  "Follow-up",
  "Appointment Confirmed",
  "Completed",
  "Cancelled",
];

export const DOCTOR_PERMITTED_STATUSES = [
  "Contacted",
  "Follow-up",
  "Appointment Confirmed",
  "Completed",
  "Cancelled",
];

const statusHistorySchema = new mongoose.Schema(
  {
    previousStatus: {
      type: String,
      default: "",
      trim: true,
    },
    newStatus: {
      type: String,
      required: true,
      trim: true,
      // No enum here: preserves legacy status history.
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    updatedByName: {
      type: String,
      default: "",
      trim: true,
    },
    updatedByRole: {
      type: String,
      default: "",
      trim: true,
    },
    remarks: {
      type: String,
      default: "",
      trim: true,
      maxlength: 1000,
    },
    updatedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: true }
);

const noteSchema = new mongoose.Schema(
  {
    note: {
      type: String,
      required: true,
      trim: true,
      maxlength: 2000,
    },
    addedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    addedByName: {
      type: String,
      default: "",
      trim: true,
    },
    addedByRole: {
      type: String,
      default: "",
      trim: true,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: true }
);

const appointmentSchema = new mongoose.Schema(
  {
    patientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
      index: true,
    },

    patientName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },

    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },

    phone: {
      type: String,
      required: true,
      trim: true,
    },

    speciality: {
      type: String,
      required: true,
      trim: true,
    },

    doctorId: {
      type: String,
      required: true,
      index: true,
    },

    doctorName: {
      type: String,
      required: true,
      trim: true,
    },

    assignedDoctorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Doctor",
      default: null,
      index: true,
    },

    assignedDoctorName: {
      type: String,
      default: "",
      trim: true,
    },

    appointmentDate: {
      type: String,
      required: true,
    },

    appointmentTime: {
      type: String,
      required: true,
      trim: true,
    },

    reason: {
      type: String,
      default: "",
      trim: true,
      maxlength: 2000,
    },

    source: {
      type: String,
      enum: ["appointment", "contact", "enquiry"],
      default: "appointment",
    },

    // Current status must use the seven common statuses.
    status: {
      type: String,
      enum: ENQUIRY_STATUSES,
      default: "New",
      index: true,
    },

    statusHistory: {
      type: [statusHistorySchema],
      default: [],
    },

    internalRemarks: {
      type: [noteSchema],
      default: [],
    },

    followUpNotes: {
      type: [noteSchema],
      default: [],
    },

    idempotencyKey: {
      type: String,
      default: undefined,
      trim: true,
      maxlength: 128,
    },
  },
  { timestamps: true }
);

// Query indexes
appointmentSchema.index({ createdAt: -1 });

appointmentSchema.index({
  assignedDoctorId: 1,
  status: 1,
  createdAt: -1,
});

// Unique idempotency index
appointmentSchema.index(
  { idempotencyKey: 1 },
  {
    unique: true,
    sparse: true,
    name: "unique_appointment_idempotency_key",
  }
);

const Appointment =
  mongoose.models.Appointment ||
  mongoose.model("Appointment", appointmentSchema);

export default Appointment;
