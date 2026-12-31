
import AboutPage from "../models/AboutPage.js";
import { mergeContent } from "../utils/mergeContent.js";

const aboutContent = {
  hero: {
    title: "About Bundelkhand Hospital",
    subtitle: "Your Health, Our Priority",
    description:
      "We are dedicated to providing compassionate, accessible, and quality healthcare for everyone.",
    image:
      "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d",
  },

  about: {
    label: "Who We Are",
    title: "We Care About Your Health",
    description:
      "Bundelkhand Hospital is committed to delivering exceptional healthcare through experienced professionals, modern facilities, and patient-focused services.",
    secondaryDescription:
      "Our mission is to make quality healthcare accessible and convenient for every individual and family.",
    image:
      "https://images.unsplash.com/photo-1551601651-2a8555f1a136",
    secondaryImage:
      "https://images.unsplash.com/photo-1579684385127-1ef15d508118",
  },

  lookingFor: {
    title: "What Are You Looking For?",
    description:
      "Find the right healthcare services to meet your needs.",
    cards: [
      {
        title: "Find a Doctor",
        description:
          "Connect with experienced doctors and healthcare professionals.",
        image:
          "https://images.unsplash.com/photo-1594824476967-48c8b964273f",
        link: "/doctors",
      },
      {
        title: "Find a Clinic",
        description:
          "Discover modern clinics offering quality patient care.",
        image:
          "https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d",
        link: "/contact",
      },
      {
        title: "Find a Lab",
        description:
          "Access reliable diagnostic and laboratory services.",
        image:
          "https://images.unsplash.com/photo-1579154204601-01588f351e67",
        link: "/services",
      },
    ],
  },

  specialities: {
    title: "Our Medical Specialities",
    description:
      "Comprehensive medical services across different healthcare specialities.",
    cards: [
      {
        title: "Cardiology",
        description: "Expert heart and cardiovascular care.",
        image:
          "https://images.unsplash.com/photo-1559757148-5c350d0d3c56",
      },
      {
        title: "Dentistry",
        description: "Complete dental care for healthy smiles.",
        image:
          "https://images.unsplash.com/photo-1606811971618-4486d14f3f99",
      },
      {
        title: "Neurology",
        description: "Advanced care for brain and nervous system conditions.",
        image:
          "https://images.unsplash.com/photo-1559757175-0eb30cd8c063",
      },
      {
        title: "Orthopedics",
        description: "Specialized bone, joint, and muscle care.",
        image:
          "https://images.unsplash.com/photo-1584982751601-97dcc096659c",
      },
      {
        title: "Diagnostics",
        description: "Modern diagnostic and testing services.",
        image:
          "https://images.unsplash.com/photo-1579684385127-1ef15d508118",
      },
      {
        title: "Eye Care",
        description: "Professional vision and eye health services.",
        image:
          "https://images.unsplash.com/photo-1511174511562-5f7f18b874f8",
      },
      {
        title: "Primary Care",
        description: "Everyday healthcare for you and your family.",
        image:
          "https://images.unsplash.com/photo-1666214280557-f1b5022eb634",
      },
      {
        title: "Urology",
        description: "Specialized urinary and reproductive healthcare.",
        image:
          "https://images.unsplash.com/photo-1576091160550-2173dba999ef",
      },
    ],
  },

  doctors: {
    title: "Meet Our Specialists",
    description:
      "Our experienced medical professionals are dedicated to your well-being.",
    cards: [
      {
        name: "Dr. Elena Martinez",
        specialty: "Cardiologist",
        experience: "12 Years Experience",
        image:
          "https://images.unsplash.com/photo-1559839734-2b71ea197ec2",
      },
      {
        name: "Dr. Marcus Chen",
        specialty: "Neurologist",
        experience: "10 Years Experience",
        image:
          "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d",
      },
      {
        name: "Dr. Sophia Williams",
        specialty: "Dentist",
        experience: "8 Years Experience",
        image:
          "https://images.unsplash.com/photo-1594824476967-48c8b964273f",
      },
      {
        name: "Dr. James Anderson",
        specialty: "Orthopedic",
        experience: "15 Years Experience",
        image:
          "https://images.unsplash.com/photo-1622253692010-333f2da6031d",
      },
    ],
  },

  features: {
    title: "Why Choose Bundelkhand Hospital?",
    description:
      "We combine professional expertise with compassionate care to deliver a better healthcare experience.",
    cards: [
      {
        title: "Experienced Doctors",
        description:
          "Get care from qualified and experienced healthcare professionals.",
        icon: "doctor",
      },
      {
        title: "Modern Technology",
        description:
          "We use modern medical technology to support quality healthcare.",
        icon: "technology",
      },
      {
        title: "Patient First",
        description:
          "Your comfort, safety, and well-being are always our priority.",
        icon: "heart",
      },
      {
        title: "Easy Appointments",
        description:
          "Book appointments conveniently and save your valuable time.",
        icon: "appointment",
      },
    ],
  },

  statistics: {
    title: "Bundelkhand Hospital By The Numbers",
    items: [
      { number: "150+", label: "Expert Doctors" },
      { number: "50K+", label: "Happy Patients" },
      { number: "25+", label: "Medical Specialities" },
      { number: "15+", label: "Years of Experience" },
    ],
  },

  blogs: {
    title: "Latest Health Insights",
    description:
      "Explore helpful healthcare articles and tips for a healthier lifestyle.",
    cards: [
      {
        title: "Tips for a Healthy Heart",
        category: "Heart Health",
        description:
          "Discover simple lifestyle habits that support your cardiovascular health.",
        image:
          "https://images.unsplash.com/photo-1505576399279-565b52d4ac71",
        link: "/blog",
      },
      {
        title: "Preparing for Your Doctor Visit",
        category: "Healthcare",
        description:
          "Learn how to prepare for a productive and comfortable doctor appointment.",
        image:
          "https://images.unsplash.com/photo-1551601651-2a8555f1a136",
        link: "/blog",
      },
      {
        title: "The Importance of Regular Screenings",
        category: "Prevention",
        description:
          "Understand how routine health screenings help with early detection.",
        image:
          "https://images.unsplash.com/photo-1579154204601-01588f351e67",
        link: "/blog",
      },
    ],
  },

  closing: {
    title: "Your Health Journey Starts Here",
    description:
      "Take the next step towards better health. Connect with our healthcare team and get the care you deserve.",
    buttonText: "Book an Appointment",
    buttonLink: "/appointment",
  },
};

// GET: Retrieve About Page content
export const getAboutPage = async (req, res) => {
  try {
    let aboutPage = await AboutPage.findOne({ key: "about" });

    if (!aboutPage) {
      aboutPage = await AboutPage.create({
        key: "about",
        content: aboutContent,
      });
    }

    const responseData = aboutPage.content ? { ...aboutPage.content } : {};
    if (Array.isArray(responseData?.specialities?.cards)) {
      responseData.specialities = {
        ...responseData.specialities,
        cards: responseData.specialities.cards.map((card) =>
          card?.image === "https://images.unsplash.com/photo-1581093458791-9d42e3c7e6b5"
            ? { ...card, image: "https://images.unsplash.com/photo-1579684385127-1ef15d508118" }
            : card
        ),
      };
    }

    return res.status(200).json({
      success: true,
      message: "About Page Content Retrieved Successfully",
      data: responseData,
    });
  } catch (error) {
    console.error("Get About Page Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve About Page Content",
      error: error.message,
    });
  }
};

// POST: Create About Page content
export const createAboutPage = async (req, res) => {
  try {
    const existingPage = await AboutPage.findOne({ key: "about" });

    if (existingPage) {
      return res.status(409).json({
        success: false,
        message: "About Page content already exists",
      });
    }

    const aboutPage = await AboutPage.create({
      key: "about",
      content: req.body,
    });

    return res.status(201).json({
      success: true,
      message: "About Page Created Successfully",
      data: aboutPage.content,
    });
  } catch (error) {
    console.error("Create About Page Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create About Page",
      error: error.message,
    });
  }
};

// PUT: Update About Page content
export const updateAboutPage = async (req, res) => {
  try {
    const incomingContent = req.body.content || req.body;
    const existingPage = await AboutPage.findOne({ key: "about" });
    const content = mergeContent(existingPage?.content || {}, incomingContent);
    const aboutPage = await AboutPage.findOneAndUpdate(
      { key: "about" },
      { $set: { content } },
      {
        returnDocument: "after",
        runValidators: true,
        upsert: true,
        setDefaultsOnInsert: true,
      }
    );

    return res.status(200).json({
      success: true,
      message: "About Page Updated Successfully",
      data: aboutPage.content,
    });
  } catch (error) {
    console.error("Update About Page Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update About Page",
      error: error.message,
    });
  }
};
