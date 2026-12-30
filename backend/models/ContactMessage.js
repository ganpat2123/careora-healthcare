
import mongoose from "mongoose";
import { ENQUIRY_STATUSES } from "./Appointment.js";

const statusHistorySchema = new mongoose.Schema(
  {
    previousStatus: {
      type: String,
      default: "",
    },
    newStatus: {
      type: String,
      required: true,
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

const contactMessageSchema = new mongoose.Schema(
  {
    patientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
      index: true,
    },

    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 100,
    },

    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      maxlength: 150,
    },

    phone: {
      type: String,
      trim: true,
      default: "",
      maxlength: 20,
    },

    subject: {
      type: String,
      required: true,
      trim: true,
      maxlength: 150,
    },

    message: {
      type: String,
      required: true,
      trim: true,
      minlength: 10,
      maxlength: 3000,
    },

    speciality: {
      type: String,
      trim: true,
      default: "",
    },

    doctorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Doctor",
      default: null,
      index: true,
    },

    doctorName: {
      type: String,
      trim: true,
      default: "",
    },

    appointmentDate: {
      type: String,
      default: "",
    },

    appointmentTime: {
      type: String,
      default: "",
    },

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
  {
    timestamps: true,
  }
);

// Query indexes
contactMessageSchema.index({ createdAt: -1 });

contactMessageSchema.index({
  doctorId: 1,
  status: 1,
  createdAt: -1,
});

// Unique idempotency key for duplicate request protection
contactMessageSchema.index(
  { idempotencyKey: 1 },
  {
    unique: true,
    sparse: true,
    name: "unique_contact_idempotency_key",
  }
);

const ContactMessage =
  mongoose.models.ContactMessage ||
  mongoose.model("ContactMessage", contactMessageSchema);

export default ContactMessage;
