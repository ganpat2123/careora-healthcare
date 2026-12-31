
import ContactPage from "../models/ContactPage.js";

const allowedFields = [
  "heroEyebrow",
  "heroTitle",
  "heroHighlight",
  "heroDescription",
  "heroImage",
  "imageNoteTitle",
  "imageNoteDescription",
  "email",
  "emailDescription",
  "phone",
  "phoneDescription",
  "address",
  "addressDescription",
  "workingHours",
  "bottomEyebrow",
  "bottomTitle",
  "bottomDescription",
];

export const getContactPage = async (req, res, next) => {
  try {
    const page = await ContactPage.findOne({ pageKey: "main" }).lean();

    if (!page) {
      return res.status(404).json({
        success: false,
        message: "Contact page content not initialized.",
      });
    }

    return res.status(200).json({
      success: true,
      data: page,
    });
  } catch (error) {
    next(error);
  }
};

export const updateContactPage = async (req, res, next) => {
  try {
    const updates = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] = String(req.body[field]).trim();
      }
    });

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: "Please provide contact page fields to update.",
      });
    }

    const page = await ContactPage.findOneAndUpdate(
      { pageKey: "main" },
      { $set: updates, $setOnInsert: { pageKey: "main" } },
      {
        returnDocument: "after",
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true,
      }
    );

    return res.status(200).json({
      success: true,
      message: "Contact page updated successfully.",
      data: page,
    });
  } catch (error) {
    next(error);
  }
};

export const initializeContactPage = async (req, res, next) => {
  try {
    const existingPage = await ContactPage.findOne({ pageKey: "main" });

    if (existingPage) {
      return res.status(200).json({
        success: true,
        message: "Contact page already initialized.",
        data: existingPage,
      });
    }

    const page = await ContactPage.create({
      pageKey: "main",
      heroEyebrow: "BUNDELKHAND HOSPITAL / CONTACT",
      heroTitle: "We're here to",
      heroHighlight: "listen.",
      heroDescription:
        "Have a question about our services or need help finding the right care? Reach out to our team. We're happy to help you take the next step.",
      heroImage:
        "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=1000&auto=format&fit=crop&q=85",
      imageNoteTitle: "Your care matters.",
      imageNoteDescription: "Every question deserves attention.",
      email: "",
      emailDescription:
        "Have a question? Write to our team and we will be happy to assist.",
      phone: "",
      phoneDescription:
        "Need help with an appointment or finding a clinician? Contact our team.",
      address: "",
      addressDescription:
        "Find our location and connect with the Bundelkhand Hospital team.",
      workingHours: "",
      bottomEyebrow: "BUNDELKHAND HOSPITAL / YOUR CARE, CONNECTED",
      bottomTitle: "Better conversations lead to better care.",
      bottomDescription:
        "We're committed to making your healthcare journey feel clearer, simpler and more connected.",
    });

    return res.status(201).json({
      success: true,
      message: "Contact page initialized successfully.",
      data: page,
    });
  } catch (error) {
    next(error);
  }
};
