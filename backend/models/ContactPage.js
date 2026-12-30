
import mongoose from "mongoose";

const contactPageSchema = new mongoose.Schema(
  {
    pageKey: {
      type: String,
      default: "main",
      unique: true,
    },

    heroEyebrow: { type: String, default: "BUNDELKHAND HOSPITAL / CONTACT" },
    heroTitle: { type: String, default: "We're here to" },
    heroHighlight: { type: String, default: "listen." },
    heroDescription: { type: String, default: "" },
    heroImage: { type: String, default: "" },

    imageNoteTitle: { type: String, default: "Your care matters." },
    imageNoteDescription: { type: String, default: "" },

    email: { type: String, default: "" },
    emailDescription: { type: String, default: "" },

    phone: { type: String, default: "" },
    phoneDescription: { type: String, default: "" },

    address: { type: String, default: "" },
    addressDescription: { type: String, default: "" },

    workingHours: { type: String, default: "" },

    bottomEyebrow: {
      type: String,
      default: "BUNDELKHAND HOSPITAL / YOUR CARE, CONNECTED",
    },
    bottomTitle: {
      type: String,
      default: "Better conversations lead to better care.",
    },
    bottomDescription: { type: String, default: "" },
  },
  { timestamps: true }
);

const ContactPage =
  mongoose.models.ContactPage ||
  mongoose.model("ContactPage", contactPageSchema);

export default ContactPage;