
import ServicePage from "../models/ServicePage.js";
import { mergeContent } from "../utils/mergeContent.js";

// ==========================================
// DEFAULT SERVICES PAGE CONTENT
// ==========================================

const serviceContent = {
  hero: {
    subtitle: "OUR SERVICES",
    title: "Healthcare Services Designed Around You",
    description:
      "Discover trusted healthcare services, connect with experienced clinicians, and get the care you need with Bundelkhand Hospital.",
    image: "https://images.unsplash.com/photo-1551076805-e1869033e561",
  },

  introduction: {
    subtitle: "OUR SERVICES",
    title: "Complete Healthcare Support",
    description:
      "From finding the right medical service to connecting with healthcare professionals, Bundelkhand Hospital makes your healthcare journey easier.",
  },

  services: [
    {
      id: 1,
      title: "General Consultation",
      description:
        "Get professional medical advice, routine health assessments, and personalized treatment guidance.",
      icon: "stethoscope",
      image: "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d",
      link: "/doctors",
    },
    {
      id: 2,
      title: "Cardiology",
      description:
        "Comprehensive heart health assessments and cardiovascular care.",
      icon: "heart",
      image: "https://images.unsplash.com/photo-1559757148-5c350d0d3c56",
      link: "/doctors",
    },
    {
      id: 3,
      title: "Dental Care",
      description:
        "Professional dental examinations and oral health treatments.",
      icon: "tooth",
      image: "https://images.unsplash.com/photo-1606811971618-4486d14f3f99",
      link: "/doctors",
    },
    {
      id: 4,
      title: "Neurology",
      description:
        "Specialized care for brain and nervous system conditions.",
      icon: "brain",
      image: "https://images.unsplash.com/photo-1559757175-0eb30cd8c063",
      link: "/doctors",
    },
    {
      id: 5,
      title: "Orthopedics",
      description: "Expert care for bones, joints, and muscles.",
      icon: "bone",
      image: "https://images.unsplash.com/photo-1584982751601-97dcc096659c",
      link: "/doctors",
    },
    {
      id: 6,
      title: "Diagnostic Services",
      description:
        "Reliable diagnostic testing and laboratory services.",
      icon: "microscope",
      image: "https://images.unsplash.com/photo-1579154204601-01588f351e67",
      link: "/contact",
    },
  ],

  dropdowns: [
    {
      id: 1,
      title: "Care Services",
      subtitle: "Explore Our Healthcare Services",
      description: "Find the right healthcare service for your needs.",
      options: [
        {
          id: 1,
          title: "Primary Care",
          description:
            "Routine checkups, preventive care, and general medical consultations.",
          link: "/services",
        },
        {
          id: 2,
          title: "Specialist Care",
          description:
            "Connect with specialists for personalized medical treatment.",
          link: "/doctors",
        },
        {
          id: 3,
          title: "Diagnostic Care",
          description:
            "Access laboratory testing and diagnostic services.",
          link: "/services",
        },
      ],
    },
    {
      id: 2,
      title: "Find a Clinician",
      subtitle: "Connect With Healthcare Professionals",
      description:
        "Find qualified clinicians and choose the right professional for your healthcare needs.",
      options: [
        {
          id: 1,
          title: "Browse Doctors",
          description:
            "Explore experienced doctors across different specialities.",
          link: "/doctors",
        },
        {
          id: 2,
          title: "Explore Specialities",
          description:
            "Find clinicians based on their medical speciality.",
          link: "/specialities",
        },
        {
          id: 3,
          title: "Book an Appointment",
          description:
            "Connect with a clinician and schedule your appointment.",
          link: "/appointments",
        },
      ],
    },
    {
      id: 3,
      title: "How It Works",
      subtitle: "Your Healthcare Journey Made Simple",
      description:
        "Understand how Bundelkhand Hospital helps you discover and access healthcare.",
      options: [
        {
          id: 1,
          title: "Explore Services",
          description:
            "Browse healthcare services and find the care you need.",
          link: "/services",
        },
        {
          id: 2,
          title: "Choose Your Clinician",
          description:
            "Find a suitable healthcare professional for your needs.",
          link: "/find-a-clinician",
        },
        {
          id: 3,
          title: "Schedule Your Visit",
          description:
            "Book an appointment and take the next step in your healthcare journey.",
          link: "/appointments",
        },
      ],
    },
  ],

  whyChooseUs: {
    subtitle: "WHY CHOOSE BUNDELKHAND HOSPITAL",
    title: "Healthcare You Can Trust",
    description:
      "We combine professional expertise, modern facilities, and compassionate support to provide a better healthcare experience.",
    features: [
      {
        id: 1,
        title: "Experienced Professionals",
        description:
          "Qualified healthcare professionals focused on your well-being.",
        icon: "user-doctor",
      },
      {
        id: 2,
        title: "Modern Facilities",
        description: "Modern healthcare facilities and diagnostic support.",
        icon: "hospital",
      },
      {
        id: 3,
        title: "Patient-Centered Care",
        description: "Personalized attention and care for every patient.",
        icon: "heart",
      },
      {
        id: 4,
        title: "Easy Appointments",
        description:
          "Convenient appointment booking and healthcare access.",
        icon: "calendar",
      },
    ],
  },

  cta: {
    title: "Your Health Matters to Us",
    description:
      "Discover the right healthcare services and take the next step towards better health.",
    buttonText: "Book an Appointment",
    buttonLink: "/appointments",
  },
};

// ==========================================
// COMPLETE DETAILS FOR EACH SERVICE
// ==========================================

const serviceDetailsContent = {
  1: {
    overview: {
      eyebrow: "GENERAL CONSULTATION",
      title: "Personalized Care Starts With a Conversation",
      description:
        "Connect with healthcare professionals for routine health assessments, medical guidance, preventive care, and support for your everyday health concerns.",
    },
    benefits: [
      "Routine health assessments",
      "Personalized medical guidance",
      "Preventive healthcare support",
      "Follow-up consultation guidance",
      "Access to qualified clinicians",
    ],
    process: [
      {
        number: "01",
        title: "Explore Care",
        description: "Review available consultation services and clinicians.",
      },
      {
        number: "02",
        title: "Choose a Clinician",
        description: "Find a healthcare professional suited to your needs.",
      },
      {
        number: "03",
        title: "Book a Visit",
        description: "Request an appointment at a convenient time.",
      },
      {
        number: "04",
        title: "Get Guidance",
        description: "Discuss your concerns and receive professional guidance.",
      },
    ],
    whyChoose: [
      "Patient-focused consultation experience",
      "Convenient appointment requests",
      "Support for routine health concerns",
      "Access to different medical specialities",
    ],
    faqs: [
      {
        question: "What is a general consultation?",
        answer:
          "A general consultation is an opportunity to discuss your health concerns, routine checkups, and preventive healthcare needs with a healthcare professional.",
      },
      {
        question: "Can I book an appointment online?",
        answer:
          "You can explore clinicians and use the appointment request process available on Bundelkhand Hospital.",
      },
      {
        question: "Should I bring previous medical records?",
        answer:
          "If available, bring relevant prescriptions, reports, and medical records to help your clinician understand your health history.",
      },
    ],
    relatedServices: [2, 3, 6],
    cta: {
      title: "Take the First Step Towards Better Health",
      description:
        "Connect with a healthcare professional for your consultation needs.",
      buttonText: "Book a Consultation",
    },
  },

  2: {
    overview: {
      eyebrow: "CARDIOLOGY",
      title: "Dedicated Support for Your Heart Health",
      description:
        "Explore cardiovascular care services focused on heart health assessments, risk-factor discussions, monitoring, and specialist consultation.",
    },
    benefits: [
      "Heart health assessment support",
      "Cardiovascular risk-factor discussions",
      "Blood pressure monitoring guidance",
      "Specialist consultation access",
      "Ongoing care coordination",
    ],
    process: [
      {
        number: "01",
        title: "Explore Cardiology",
        description: "Learn about available heart health services.",
      },
      {
        number: "02",
        title: "Find a Specialist",
        description: "Explore clinicians with cardiology expertise.",
      },
      {
        number: "03",
        title: "Request an Appointment",
        description: "Choose a suitable appointment option.",
      },
      {
        number: "04",
        title: "Discuss Your Health",
        description: "Speak with your clinician about your concerns.",
      },
    ],
    whyChoose: [
      "Access to specialist care",
      "Patient-centered consultations",
      "Support for preventive heart health",
      "Coordinated follow-up guidance",
    ],
    faqs: [
      {
        question: "When should I consult a cardiologist?",
        answer:
          "A clinician may recommend a cardiology consultation based on symptoms, medical history, risk factors, or test results.",
      },
      {
        question: "What should I bring to my appointment?",
        answer:
          "Bring available medical reports, prescriptions, previous test results, and a list of medicines you take.",
      },
      {
        question: "Can I discuss preventive heart care?",
        answer:
          "Yes. You can discuss lifestyle, risk factors, and appropriate preventive assessments with your clinician.",
      },
    ],
    relatedServices: [1, 4, 6],
    cta: {
      title: "Give Your Heart Health Attention",
      description:
        "Explore cardiology care and connect with a suitable clinician.",
      buttonText: "Find a Cardiologist",
    },
  },

  3: {
    overview: {
      eyebrow: "DENTAL CARE",
      title: "Helping You Maintain a Healthier Smile",
      description:
        "Explore oral healthcare services including dental examinations, preventive guidance, oral hygiene support, and access to dental professionals.",
    },
    benefits: [
      "Routine dental examination support",
      "Oral hygiene guidance",
      "Preventive dental care",
      "Dental specialist access",
      "Follow-up care coordination",
    ],
    process: [
      {
        number: "01",
        title: "Explore Dental Care",
        description: "Review dental consultation options.",
      },
      {
        number: "02",
        title: "Choose a Dentist",
        description: "Find a suitable dental professional.",
      },
      {
        number: "03",
        title: "Schedule a Visit",
        description: "Request a convenient appointment.",
      },
      {
        number: "04",
        title: "Discuss Your Smile",
        description: "Talk about your oral health concerns with your dentist.",
      },
    ],
    whyChoose: [
      "Focus on preventive oral healthcare",
      "Access to dental professionals",
      "Patient-friendly consultation process",
      "Support for routine dental visits",
    ],
    faqs: [
      {
        question: "How often should I get a dental checkup?",
        answer:
          "Your dentist can recommend a suitable checkup schedule based on your oral health and individual needs.",
      },
      {
        question: "What should I bring to a dental appointment?",
        answer:
          "Bring relevant dental records, previous reports, and details of any ongoing dental concerns.",
      },
      {
        question: "Can I ask about preventive dental care?",
        answer:
          "Yes. Your dentist can guide you on oral hygiene, preventive care, and appropriate follow-up visits.",
      },
    ],
    relatedServices: [1, 6, 5],
    cta: {
      title: "Make Your Oral Health a Priority",
      description:
        "Connect with a dental professional and explore your care options.",
      buttonText: "Find Dental Care",
    },
  },

  4: {
    overview: {
      eyebrow: "NEUROLOGY",
      title: "Specialist Support for Brain and Nerve Health",
      description:
        "Explore neurological consultation services for concerns involving the brain, spinal cord, nerves, and related functions.",
    },
    benefits: [
      "Neurological consultation access",
      "Support for symptom assessment",
      "Specialist care coordination",
      "Review of relevant medical reports",
      "Follow-up consultation guidance",
    ],
    process: [
      {
        number: "01",
        title: "Explore Neurology",
        description: "Understand available neurological care options.",
      },
      {
        number: "02",
        title: "Find a Neurologist",
        description: "Explore clinicians with neurological expertise.",
      },
      {
        number: "03",
        title: "Request a Visit",
        description: "Choose an appointment option.",
      },
      {
        number: "04",
        title: "Get Specialist Guidance",
        description: "Discuss symptoms and medical history with your clinician.",
      },
    ],
    whyChoose: [
      "Access to neurological specialists",
      "Individual-focused consultations",
      "Support with medical report reviews",
      "Coordinated follow-up care",
    ],
    faqs: [
      {
        question: "What does a neurologist treat?",
        answer:
          "Neurologists assess and manage conditions involving the brain, spinal cord, nerves, and related functions.",
      },
      {
        question: "What records should I bring?",
        answer:
          "Bring previous prescriptions, scan reports, test results, and a summary of your symptoms if available.",
      },
      {
        question: "Can I book a follow-up consultation?",
        answer:
          "You can discuss follow-up requirements and scheduling with your clinician.",
      },
    ],
    relatedServices: [1, 2, 6],
    cta: {
      title: "Connect With Neurological Care",
      description:
        "Explore specialist support for your neurological health concerns.",
      buttonText: "Find a Neurologist",
    },
  },

  5: {
    overview: {
      eyebrow: "ORTHOPEDICS",
      title: "Care and Guidance for Bones and Joints",
      description:
        "Explore orthopaedic services for bone, joint, muscle, and mobility-related concerns with access to relevant healthcare professionals.",
    },
    benefits: [
      "Orthopaedic consultation access",
      "Joint and mobility assessment support",
      "Bone health guidance",
      "Review of relevant imaging reports",
      "Follow-up care coordination",
    ],
    process: [
      {
        number: "01",
        title: "Explore Orthopedics",
        description: "Review available orthopaedic care options.",
      },
      {
        number: "02",
        title: "Choose a Specialist",
        description: "Find an appropriate orthopaedic clinician.",
      },
      {
        number: "03",
        title: "Book Your Visit",
        description: "Request an appointment.",
      },
      {
        number: "04",
        title: "Discuss Mobility",
        description: "Talk about your concerns and care options.",
      },
    ],
    whyChoose: [
      "Access to orthopaedic professionals",
      "Support for mobility-related concerns",
      "Patient-focused consultation",
      "Coordinated follow-up guidance",
    ],
    faqs: [
      {
        question: "When should I consult an orthopaedic specialist?",
        answer:
          "Consider discussing persistent bone, joint, muscle, or mobility concerns with a healthcare professional.",
      },
      {
        question: "Should I bring X-ray or scan reports?",
        answer:
          "Bring any relevant imaging reports, prescriptions, and previous medical records if available.",
      },
      {
        question: "Can orthopaedics help with joint pain?",
        answer:
          "An orthopaedic clinician can assess joint concerns and discuss suitable care options based on your condition.",
      },
    ],
    relatedServices: [1, 3, 6],
    cta: {
      title: "Take the Next Step Towards Better Mobility",
      description:
        "Explore orthopaedic care and connect with a suitable specialist.",
      buttonText: "Find an Orthopedic Specialist",
    },
  },

  6: {
    overview: {
      eyebrow: "DIAGNOSTIC SERVICES",
      title: "Clearer Information Through Diagnostic Support",
      description:
        "Explore diagnostic and laboratory service information to understand available testing options and coordinate with healthcare professionals.",
    },
    benefits: [
      "Diagnostic service information",
      "Laboratory testing coordination",
      "Support with test report access",
      "Healthcare professional guidance",
      "Convenient service discovery",
    ],
    process: [
      {
        number: "01",
        title: "Explore Tests",
        description: "Review available diagnostic service information.",
      },
      {
        number: "02",
        title: "Discuss Requirements",
        description: "Confirm suitable tests with your healthcare professional.",
      },
      {
        number: "03",
        title: "Arrange Testing",
        description: "Contact the relevant service to understand availability.",
      },
      {
        number: "04",
        title: "Review Results",
        description: "Discuss test results with your healthcare professional.",
      },
    ],
    whyChoose: [
      "Convenient diagnostic service discovery",
      "Support for test coordination",
      "Information about testing options",
      "Connection with healthcare professionals",
    ],
    faqs: [
      {
        question: "Do all diagnostic tests require preparation?",
        answer:
          "Preparation depends on the specific test. Confirm instructions with the testing provider or your healthcare professional.",
      },
      {
        question: "Who explains my test results?",
        answer:
          "Your healthcare professional can help interpret results in the context of your health and medical history.",
      },
      {
        question: "Can I ask about available tests?",
        answer:
          "Yes. Contact the relevant service or your healthcare professional to confirm available tests and requirements.",
      },
    ],
    relatedServices: [1, 2, 4],
    cta: {
      title: "Get the Information You Need",
      description:
        "Explore diagnostic services and discuss testing requirements with a professional.",
      buttonText: "Contact Us",
    },
  },
};

// ==========================================
// GET SERVICES PAGE
// GET /api/services
// ==========================================

export const getServicePage = async (req, res) => {
  try {
    let servicePage = await ServicePage.findOne({ key: "services" });

    if (!servicePage) {
      servicePage = await ServicePage.create({
        key: "services",
        content: serviceContent,
      });
    }

    return res.status(200).json({
      success: true,
      message: "Service Page Content Retrieved Successfully",
      data: servicePage.content,
    });
  } catch (error) {
    console.error("Get Service Page Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to retrieve Service Page Content",
      error: error.message,
    });
  }
};

// ==========================================
// GET SINGLE SERVICE DETAILS
// GET /api/services/:id
// ==========================================

export const getServiceById = async (req, res) => {
  try {
    const servicePage = await ServicePage.findOne({ key: "services" });

    if (!servicePage) {
      return res.status(404).json({
        success: false,
        message: "Services page not found",
      });
    }

    const services = servicePage.content?.services || [];

    const service = services.find(
      (item) => String(item.id) === String(req.params.id)
    );

    if (!service) {
      return res.status(404).json({
        success: false,
        message: "Service not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Service Details Retrieved Successfully",
      data: service,
    });
  } catch (error) {
    console.error("Get Service Details Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to retrieve service details",
      error: error.message,
    });
  }
};

// ==========================================
// INITIALIZE DETAILS FOR EXISTING SERVICES
// POST /api/services/initialize-details
// ==========================================

export const initializeServiceDetails = async (req, res) => {
  try {
    const page = await ServicePage.findOne({ key: "services" });

    if (!page) {
      return res.status(404).json({
        success: false,
        message: "Services page not found. Initialize the services page first.",
      });
    }

    const updatedServices = (page.content.services || []).map((service) => {
      const plainService =
        typeof service.toObject === "function"
          ? service.toObject()
          : service;

      return {
        ...plainService,
        details:
          serviceDetailsContent[String(service.id)] ||
          plainService.details ||
          {},
      };
    });

    page.content.services = updatedServices;
    page.markModified("content");
    await page.save();

    return res.status(200).json({
      success: true,
      message: "All service details added successfully",
      data: page.content.services,
    });
  } catch (error) {
    console.error("Initialize Service Details Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to initialize service details",
      error: error.message,
    });
  }
};

// ==========================================
// CREATE SERVICES PAGE
// POST /api/services
// ==========================================

export const createServicePage = async (req, res) => {
  try {
    const existingPage = await ServicePage.findOne({ key: "services" });

    if (existingPage) {
      return res.status(409).json({
        success: false,
        message: "Service Page content already exists. Use PUT to update it.",
      });
    }

    const content = req.body.content || req.body;

    if (
      !content ||
      typeof content !== "object" ||
      Array.isArray(content)
    ) {
      return res.status(400).json({
        success: false,
        message: "Valid service page content is required",
      });
    }

    const servicePage = await ServicePage.create({
      key: "services",
      content,
    });

    return res.status(201).json({
      success: true,
      message: "Service Page Created Successfully",
      data: servicePage.content,
    });
  } catch (error) {
    console.error("Create Service Page Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to create Service Page",
      error: error.message,
    });
  }
};

// ==========================================
// UPDATE SERVICES PAGE
// PUT /api/services
// ==========================================

export const updateServicePage = async (req, res) => {
  try {
    const content = req.body.content || req.body;

    if (
      !content ||
      typeof content !== "object" ||
      Array.isArray(content)
    ) {
      return res.status(400).json({
        success: false,
        message: "Valid service page content is required",
      });
    }

    const existingPage = await ServicePage.findOne({ key: "services" });
    const mergedContent = mergeContent(existingPage?.content || {}, content);

    const servicePage = await ServicePage.findOneAndUpdate(
      { key: "services" },
      {
        $set: {
          content: mergedContent,
          key: "services",
        },
      },
      {
        returnDocument: "after",
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true,
      }
    );

    return res.status(200).json({
      success: true,
      message: "Service Page Updated Successfully",
      data: servicePage.content,
    });
  } catch (error) {
    console.error("Update Service Page Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to update Service Page",
      error: error.message,
    });
  }
};
