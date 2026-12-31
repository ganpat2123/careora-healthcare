
import HowItWorksPage from "../models/HowItWorksPage.js";
import { mergeContent } from "../utils/mergeContent.js";

const defaultContent = {
  hero: {
    eyebrow: "BUNDELKHAND HOSPITAL / HOW IT WORKS",
    titleLineOne: "Better Healthcare,",
    titleLineTwo: "Made Simple.",
    description:
      "Your healthcare journey should be simple and clear. Bundelkhand Hospital helps you discover services, find clinicians, and book appointments with confidence.",
    image:
      "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=1100&q=85",
    imageAlt: "Doctor consulting with a patient",
    floatingTitle: "Your Health Matters",
    floatingSubtitle: "Care that starts with you",
    buttonText: "Find a Clinician",
    secondaryButtonText: "Explore Services",
    trustPoints: ["Easy to navigate", "Patient focused"],
  },

  process: {
    eyebrow: "YOUR JOURNEY WITH BUNDELKHAND HOSPITAL",
    title: "Four Simple Steps to Better Care",
    description:
      "From discovering the right service to receiving care, we make every step easier to understand.",
    steps: [
      {
        number: "01",
        icon: "search",
        title: "Explore Healthcare Services",
        description:
          "Discover available medical services and explore the right care options for your health needs.",
      },
      {
        number: "02",
        icon: "doctor",
        title: "Find Your Clinician",
        description:
          "Browse clinician profiles, explore specialities, and choose a healthcare professional.",
      },
      {
        number: "03",
        icon: "calendar",
        title: "Book Your Appointment",
        description:
          "Select your preferred appointment and submit your booking request with ease.",
      },
      {
        number: "04",
        icon: "heart",
        title: "Receive Personalised Care",
        description:
          "Connect with your healthcare professional and take the next step towards better health.",
      },
    ],
  },

  experience: {
    eyebrow: "A BETTER CARE EXPERIENCE",
    title: "Healthcare That Puts You First",
    description:
      "Finding healthcare should not feel complicated. Bundelkhand Hospital brings essential information and convenient healthcare access together in one experience.",
    image:
      "https://images.unsplash.com/photo-1551076805-e1869033e561?auto=format&fit=crop&w=1000&q=85",
    imageAlt: "Healthcare professional providing patient care",
    benefits: [
      "Explore healthcare services in one place",
      "Find clinicians by speciality",
      "Convenient appointment booking",
      "Patient-focused healthcare experience",
    ],
    buttonText: "Meet Our Clinicians",
  },

  cta: {
    eyebrow: "START YOUR HEALTHCARE JOURNEY",
    title: "Ready to Find the Care You Need?",
    description:
      "Explore our healthcare services and connect with clinicians who can support your health journey.",
    buttonText: "Find a Clinician",
    secondaryButtonText: "Explore Services",
  },
};

export const getHowItWorksPage = async (req, res) => {
  try {
    const page = await HowItWorksPage.findOne({ key: "how-it-works" });

    if (!page) {
      return res.status(404).json({
        success: false,
        message: "How It Works page not initialized. Run POST /initialize.",
      });
    }

    return res.status(200).json({
      success: true,
      data: page.content,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const initializeHowItWorksPage = async (req, res) => {
  try {
    const existing = await HowItWorksPage.findOne({ key: "how-it-works" });

    if (existing) {
      return res.status(200).json({
        success: true,
        message: "How It Works page already exists",
        data: existing.content,
      });
    }

    const page = await HowItWorksPage.create({
      key: "how-it-works",
      content: defaultContent,
    });

    return res.status(201).json({
      success: true,
      message: "How It Works page initialized successfully",
      data: page.content,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const updateHowItWorksPage = async (req, res) => {
  try {
    const content = req.body.content || req.body;
    const existingPage = await HowItWorksPage.findOne({ key: "how-it-works" });
    const mergedContent = mergeContent(existingPage?.content || {}, content);

    const page = await HowItWorksPage.findOneAndUpdate(
      { key: "how-it-works" },
      { $set: { content: mergedContent } },
      { returnDocument: "after", runValidators: true, upsert: true }
    );

    return res.status(200).json({
      success: true,
      message: "How It Works page updated successfully",
      data: page.content,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
