
import FAQ from "../models/FAQ.js";

// GET all FAQs
export const getFAQs = async (req, res, next) => {
  try {
    const { search = "", category = "All", includeAll = "" } = req.query;

    const filter =
      includeAll === "true" && req.user?.role === "admin"
        ? {}
        : { isPublished: true };

    if (category && category !== "All") {
      filter.category = {
        $regex: `^${category}$`,
        $options: "i",
      };
    }

    if (search.trim()) {
      filter.$or = [
        { question: { $regex: search.trim(), $options: "i" } },
        { questionHi: { $regex: search.trim(), $options: "i" } },
        { answer: { $regex: search.trim(), $options: "i" } },
        { answerHi: { $regex: search.trim(), $options: "i" } },
        { category: { $regex: search.trim(), $options: "i" } },
        { categoryHi: { $regex: search.trim(), $options: "i" } },
      ];
    }

    const data = await FAQ.find(filter)
      .sort({ sortOrder: 1, createdAt: -1 })
      .lean();

    res.status(200).json({
      success: true,
      count: data.length,
      data,
    });
  } catch (error) {
    next(error);
  }
};

// CREATE FAQ
export const createFAQ = async (req, res, next) => {
  try {
    const faq = await FAQ.create(req.body);

    res.status(201).json({
      success: true,
      message: "FAQ created successfully",
      data: faq,
    });
  } catch (error) {
    next(error);
  }
};

// UPDATE FAQ
export const updateFAQ = async (req, res, next) => {
  try {
    const faq = await FAQ.findByIdAndUpdate(
      req.params.id,
      req.body,
      { returnDocument: "after", runValidators: true }
    );

    if (!faq) {
      return res.status(404).json({
        success: false,
        message: "FAQ not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "FAQ updated successfully",
      data: faq,
    });
  } catch (error) {
    next(error);
  }
};

// DELETE FAQ
export const deleteFAQ = async (req, res, next) => {
  try {
    const faq = await FAQ.findByIdAndDelete(req.params.id);

    if (!faq) {
      return res.status(404).json({
        success: false,
        message: "FAQ not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "FAQ deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};

// INITIALIZE DEFAULT FAQs
export const initializeFAQs = async (req, res, next) => {
  try {
    const faqs = [
      {
        question: "How can I book an appointment with a doctor?",
        answer: "Visit the Request an Appointment page, select your preferred doctor and available appointment details, then submit your request. You can also contact our team for assistance.",
        category: "Appointments",
        sortOrder: 1,
      },
      {
        question: "Can I choose a specific doctor?",
        answer: "Yes. You can explore our clinician directory, review doctor profiles and select a doctor based on your healthcare needs and availability.",
        category: "Appointments",
        sortOrder: 2,
      },
      {
        question: "Can I reschedule or cancel my appointment?",
        answer: "If you need to change your appointment, contact the Bundelkhand Hospital team or use the appointment management options available in your account.",
        category: "Appointments",
        sortOrder: 3,
      },
      {
        question: "What healthcare services does Bundelkhand Hospital provide?",
        answer: "Bundelkhand Hospital helps patients explore healthcare services, medical specialities, clinician information and appointment options in one connected experience.",
        category: "Services",
        sortOrder: 4,
      },
      {
        question: "How do I find the right specialist?",
        answer: "Explore the Specialities page to learn about different areas of care, then browse clinicians to find a doctor whose expertise matches your needs.",
        category: "Services",
        sortOrder: 5,
      },
      {
        question: "Can I consult a doctor online?",
        answer: "Online consultation availability depends on the services offered by the selected clinician. Check the relevant service or appointment information before booking.",
        category: "Services",
        sortOrder: 6,
      },
      {
        question: "How do I create a Bundelkhand Hospital account?",
        answer: "Open the Register page, enter the requested information and follow the instructions to create your account.",
        category: "Account",
        sortOrder: 7,
      },
      {
        question: "How can I reset my password?",
        answer: "Go to the Login page and select Forgot Password. Follow the instructions to reset your password.",
        category: "Account",
        sortOrder: 8,
      },
      {
        question: "How can I contact Bundelkhand Hospital?",
        answer: "Visit the Contact page to find the available contact information and send your enquiry to our team.",
        category: "General",
        sortOrder: 9,
      },
      {
        question: "Is the information on Health Notes a substitute for medical advice?",
        answer: "No. Health Notes provide general educational information and are not a substitute for diagnosis, treatment or personalised advice from a qualified healthcare professional.",
        category: "General",
        sortOrder: 10,
      },
    ];

    const inserted = [];

    for (const item of faqs) {
      const faq = await FAQ.findOneAndUpdate(
        { question: item.question },
        { $setOnInsert: item },
        { upsert: true, returnDocument: "after", runValidators: true }
      );

      inserted.push(faq);
    }

    res.status(200).json({
      success: true,
      message: "FAQs initialized successfully",
      count: inserted.length,
      data: inserted,
    });
  } catch (error) {
    next(error);
  }
};
