
import SpecialityPage from "../models/SpecialityPage.js";

// ==========================================
// DEFAULT SPECIALITIES PAGE CONTENT
// ==========================================

const specialityContent = {
  hero: {
    eyebrow: "OUR MEDICAL SPECIALITIES",
    title: "Expert care for every part of your health.",
    description:
      "Explore our medical specialities and find the right care for your individual health needs.",
    image:
      "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=1000&q=85",
    imageAlt: "Healthcare professional discussing patient care",
    imageCaptionTitle: "Whole-person care",
    imageCaptionText: "Focused on your wellbeing",
    exploreButtonText: "Explore Specialities",
    appointmentButtonText: "Book Appointment",
    appointmentLink: "/register",
    note: "Explore care options across multiple medical fields",
  },

  introduction: {
    eyebrow: "CARE THAT FITS YOU",
    title: "A dedicated approach to every speciality",
    description:
      "Discover different areas of healthcare, understand your options and connect with the right care team.",
  },

  specialities: [
    {
      id: "cardiology",
      number: "01",
      name: "Cardiology",
      category: "Heart & Circulation",
      description:
        "Comprehensive care for heart health, prevention and ongoing cardiac support.",
      services: [
        "Heart health assessment",
        "Blood pressure management",
        "Cardiac consultations",
      ],
      icon: "heart",
      buttonText: "View speciality details",
    },
    {
      id: "neurology",
      number: "02",
      name: "Neurology",
      category: "Brain & Nervous System",
      description:
        "Specialist support for conditions affecting the brain, spine and nervous system.",
      services: [
        "Neurological consultations",
        "Headache assessment",
        "Nerve health evaluation",
      ],
      icon: "brain",
      buttonText: "View speciality details",
    },
    {
      id: "orthopedics",
      number: "03",
      name: "Orthopedics",
      category: "Bones & Joints",
      description:
        "Care focused on mobility, joint health and musculoskeletal wellbeing.",
      services: [
        "Joint pain assessment",
        "Bone health consultations",
        "Mobility care",
      ],
      icon: "bone",
      buttonText: "View speciality details",
    },
    {
      id: "dental",
      number: "04",
      name: "Dental Care",
      category: "Oral Health",
      description:
        "Preventive dental care and guidance for healthy teeth and gums.",
      services: [
        "Dental checkups",
        "Oral health assessment",
        "Preventive dental care",
      ],
      icon: "tooth",
      buttonText: "View speciality details",
    },
    {
      id: "general-medicine",
      number: "05",
      name: "General Medicine",
      category: "Everyday Health",
      description:
        "Your first point of care for routine health concerns and general consultations.",
      services: [
        "General consultations",
        "Routine health checks",
        "Preventive health guidance",
      ],
      icon: "stethoscope",
      buttonText: "View speciality details",
    },
    {
      id: "dermatology",
      number: "06",
      name: "Dermatology",
      category: "Skin & Hair",
      description:
        "Consultation and care for common skin, hair and nail concerns.",
      services: [
        "Skin consultations",
        "Acne care guidance",
        "Hair and scalp assessment",
      ],
      icon: "skin",
      buttonText: "View speciality details",
    },
  ],

  careApproach: {
    eyebrow: "THE BUNDELKHAND HOSPITAL DIFFERENCE",
    title: "Care that looks at the whole you.",
    description:
      "Good healthcare is more than treating a symptom. We help you find the right speciality and take the next step with confidence.",
    image:
      "https://images.unsplash.com/photo-1551076805-e1869033e561?auto=format&fit=crop&w=1000&q=85",
    imageAlt: "Medical team working together",
    stampLineOne: "Care",
    stampLineTwo: "Together",
    points: [
      "Explore care options in one place",
      "Find a suitable specialist",
      "Take the next step towards an appointment",
    ],
    buttonText: "See How It Works",
    buttonLink: "/how-it-works",
  },

  cta: {
    eyebrow: "YOUR HEALTH, YOUR NEXT STEP",
    title: "Not sure which speciality you need?",
    description:
      "Our care team can help you explore the right starting point for your healthcare journey.",
    buttonText: "Meet Our Care Team",
    buttonLink: "/doctors",
  },
};

// ==========================================
// DEFAULT INDIVIDUAL SPECIALITY DETAILS
// ==========================================

const specialityDetails = {
  cardiology: {
    name: "Cardiology",
    eyebrow: "HEART & CIRCULATION",
    title: "Give your heart the care it deserves.",
    description:
      "Explore heart health consultations, preventive assessments and ongoing support from our cardiac care team.",
    image:
      "https://images.unsplash.com/photo-1628348068343-c6a848d2b6dd?auto=format&fit=crop&w=1200&q=85",
    overview:
      "Cardiology focuses on the health of your heart and circulatory system. Consultations can help assess concerns and guide your next steps.",
    conditions: [
      "High blood pressure",
      "Heart rhythm concerns",
      "Chest discomfort",
      "Cholesterol management",
      "Heart health risk assessment",
    ],
    treatments: [
      "Cardiac consultations",
      "Blood pressure evaluation",
      "Heart health monitoring",
      "Preventive care planning",
    ],
    steps: [
      "Discuss your symptoms and health history.",
      "Get an appropriate heart health assessment.",
      "Review your care options with a clinician.",
    ],
  },

  neurology: {
    name: "Neurology",
    eyebrow: "BRAIN & NERVOUS SYSTEM",
    title: "Specialist attention for your nervous system.",
    description:
      "Find guidance for brain, nerve and neurological health concerns through a focused care approach.",
    image:
      "https://images.unsplash.com/photo-1559757175-0eb30cd8c063?auto=format&fit=crop&w=1200&q=85",
    overview:
      "Neurology is concerned with the brain, spinal cord and nerves. A consultation can help assess symptoms and identify appropriate next steps.",
    conditions: [
      "Recurring headaches",
      "Migraine concerns",
      "Nerve-related symptoms",
      "Dizziness and balance concerns",
      "Memory-related concerns",
    ],
    treatments: [
      "Neurological consultations",
      "Symptom assessment",
      "Nerve health evaluation",
      "Follow-up care planning",
    ],
    steps: [
      "Share your symptoms and medical history.",
      "Discuss the appropriate neurological assessment.",
      "Understand your next steps and follow-up options.",
    ],
  },

  orthopedics: {
    name: "Orthopedics",
    eyebrow: "BONES & JOINTS",
    title: "Move with greater confidence.",
    description:
      "Explore care for bone, joint, muscle and mobility concerns.",
    image:
      "https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=1200&q=85",
    overview:
      "Orthopedics focuses on bones, joints, muscles and ligaments. Care begins with understanding your movement and discomfort.",
    conditions: [
      "Joint pain",
      "Back and neck discomfort",
      "Sports-related injuries",
      "Mobility concerns",
      "Bone health concerns",
    ],
    treatments: [
      "Orthopedic consultations",
      "Joint assessments",
      "Mobility evaluation",
      "Recovery care guidance",
    ],
    steps: [
      "Describe your movement concerns.",
      "Discuss an appropriate physical assessment.",
      "Review your care and recovery plan.",
    ],
  },

  dental: {
    name: "Dental Care",
    eyebrow: "ORAL HEALTH",
    title: "A healthier smile starts with good care.",
    description:
      "Discover preventive dental guidance and consultations for your teeth, gums and oral health.",
    image:
      "https://images.unsplash.com/photo-1606811971618-4486d14f3f99?auto=format&fit=crop&w=1200&q=85",
    overview:
      "Dental care supports the health of your teeth, gums and mouth. Regular checkups and early attention can help maintain good oral hygiene.",
    conditions: [
      "Tooth sensitivity",
      "Gum concerns",
      "Tooth decay",
      "Oral hygiene concerns",
      "Routine dental checkup needs",
    ],
    treatments: [
      "Dental consultations",
      "Oral health assessments",
      "Preventive dental guidance",
      "Gum health evaluation",
    ],
    steps: [
      "Discuss your dental concerns.",
      "Get an oral health assessment.",
      "Understand suitable care and prevention options.",
    ],
  },

  "general-medicine": {
    name: "General Medicine",
    eyebrow: "EVERYDAY HEALTH",
    title: "Your first step towards better health.",
    description:
      "Get support for everyday health concerns, preventive checkups and general medical consultations.",
    image:
      "https://images.unsplash.com/photo-1584982751601-97dcc096659c?auto=format&fit=crop&w=1200&q=85",
    overview:
      "General medicine provides a starting point for everyday health needs. A consultation can help assess concerns and guide you towards appropriate care.",
    conditions: [
      "Common illnesses",
      "Fever and infections",
      "Digestive concerns",
      "Routine health concerns",
      "Preventive health needs",
    ],
    treatments: [
      "General consultations",
      "Routine health checks",
      "Preventive health guidance",
      "Follow-up consultations",
    ],
    steps: [
      "Tell the clinician about your health concern.",
      "Discuss an appropriate general assessment.",
      "Follow the recommended care guidance.",
    ],
  },

  dermatology: {
    name: "Dermatology",
    eyebrow: "SKIN & HAIR",
    title: "Feel confident in your skin.",
    description:
      "Explore consultations for skin, hair and nail concerns with guidance focused on your skin health.",
    image:
      "https://images.unsplash.com/photo-1616394584738-fc6e612e71b9?auto=format&fit=crop&w=1200&q=85",
    overview:
      "Dermatology focuses on the health of skin, hair and nails. A specialist consultation can help assess concerns and discuss suitable care options.",
    conditions: [
      "Acne concerns",
      "Skin irritation",
      "Hair and scalp concerns",
      "Pigmentation concerns",
      "Nail-related concerns",
    ],
    treatments: [
      "Skin consultations",
      "Skin health assessments",
      "Hair and scalp evaluation",
      "Personalised care guidance",
    ],
    steps: [
      "Describe your skin or hair concern.",
      "Discuss an appropriate specialist assessment.",
      "Review care recommendations and follow-up.",
    ],
  },
};

// ==========================================
// RESTORE MISSING DEFAULT CONTENT
// ==========================================

const restoreSpecialityContent = (
  currentContent = {},
  incomingContent = {}
) => {
  const current = currentContent || {};
  const incoming = incomingContent || {};

  return {
    ...specialityContent,
    ...current,
    ...incoming,

    hero: {
      ...specialityContent.hero,
      ...current.hero,
      ...incoming.hero,
    },

    introduction: {
      ...specialityContent.introduction,
      ...current.introduction,
      ...incoming.introduction,
    },

    specialities: Array.isArray(incoming.specialities)
      ? incoming.specialities
      : Array.isArray(current.specialities) &&
          current.specialities.length > 0
        ? current.specialities
        : specialityContent.specialities,

    careApproach: {
      ...specialityContent.careApproach,
      ...current.careApproach,
      ...incoming.careApproach,
    },

    cta: {
      ...specialityContent.cta,
      ...current.cta,
      ...incoming.cta,
    },
  };
};

// ==========================================
// GET: ALL SPECIALITIES
// ==========================================

export const getSpecialities = async (req, res) => {
  try {
    let page = await SpecialityPage.findOne({
      key: "specialities",
    });

    if (!page) {
      page = await SpecialityPage.create({
        key: "specialities",
        content: specialityContent,
        details: specialityDetails,
      });
    } else {
      page.content = restoreSpecialityContent(page.content || {});
      page.markModified("content");

      if (!page.details) {
        page.details = specialityDetails;
        page.markModified("details");
      }

      await page.save();
    }

    return res.status(200).json({
      success: true,
      message: "Specialities fetched successfully",
      data: {
        content: page.content,
        details: page.details,
      },
    });
  } catch (error) {
    console.error("Get Specialities Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve specialities",
      error: error.message,
    });
  }
};

// ==========================================
// GET: SINGLE SPECIALITY DETAILS
// ==========================================

export const getSpecialityById = async (req, res) => {
  try {
    const page = await SpecialityPage.findOne({
      key: "specialities",
    });

    if (!page) {
      return res.status(404).json({
        success: false,
        message: "Specialities page not found",
      });
    }

    const specialityId = req.params.id;

    const speciality = page.details?.[specialityId];

    if (!speciality) {
      return res.status(404).json({
        success: false,
        message: "Speciality not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Speciality details fetched successfully",
      data: speciality,
    });
  } catch (error) {
    console.error("Get Speciality Details Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve speciality details",
      error: error.message,
    });
  }
};

// ==========================================
// POST: CREATE SPECIALITIES PAGE
// ==========================================

export const createSpecialities = async (req, res) => {
  try {
    const existingPage = await SpecialityPage.findOne({
      key: "specialities",
    });

    if (existingPage) {
      return res.status(409).json({
        success: false,
        message: "Specialities page content already exists",
      });
    }

    const page = await SpecialityPage.create({
      key: "specialities",

      content: restoreSpecialityContent(
        {},
        req.body.content || {}
      ),

      details: {
        ...specialityDetails,
        ...(req.body.details || {}),
      },
    });

    return res.status(201).json({
      success: true,
      message: "Specialities page created successfully",
      data: {
        content: page.content,
        details: page.details,
      },
    });
  } catch (error) {
    console.error("Create Specialities Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create specialities page",
      error: error.message,
    });
  }
};

// ==========================================
// PUT: UPDATE SPECIALITIES PAGE
// ==========================================

export const updateSpecialities = async (req, res) => {
  try {
    const updateData = req.body || {};

    if (
      updateData.content === undefined &&
      updateData.details === undefined
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide content or details to update",
      });
    }

    let page = await SpecialityPage.findOne({
      key: "specialities",
    });

    if (!page) {
      page = new SpecialityPage({
        key: "specialities",
        content: specialityContent,
        details: specialityDetails,
      });
    }

    // Update page content while preserving missing sections.
    if (updateData.content !== undefined) {
      page.content = restoreSpecialityContent(
        page.content || {},
        updateData.content || {}
      );

      page.markModified("content");
    }

    // Replace details completely.
    // Removed speciality details will also be removed from MongoDB.
    if (updateData.details !== undefined) {
      if (
        updateData.details === null ||
        typeof updateData.details !== "object" ||
        Array.isArray(updateData.details)
      ) {
        return res.status(400).json({
          success: false,
          message: "Speciality details must be a valid object",
        });
      }

      page.details = updateData.details;
      page.markModified("details");
    }

    await page.save();

    return res.status(200).json({
      success: true,
      message: "Specialities page updated successfully",
      data: {
        content: page.content,
        details: page.details,
      },
    });
  } catch (error) {
    console.error("Update Specialities Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update specialities page",
      error: error.message,
    });
  }
};
