
import HomePage from "../models/HomePage.js";
import { mergeContent } from "../utils/mergeContent.js";

// ==========================================
// BUNDELKHAND HOSPITAL HOME PAGE CONTENT
// Default content - first time MongoDB ma save thashe.
// ==========================================

const homePageContent = {
  key: "home",

  // 1. HERO SECTION
  hero: {
    toplineLeft: "BUNDELKHAND HOSPITAL / HEART-FIRST CARE",
    toplineRight: "Your heart health matters",
    eyebrow: "A better kind of healthcare",
    titleLineOne: "Take good care",
    titleLineTwo: "of your heart.",
    titleAccent: "It matters.",
    description:
      "Heart-focused guidance, experienced clinicians and thoughtful support to help you understand your cardiovascular health and take the next step with confidence.",
    primaryButtonLabel: "Book an appointment",
    secondaryButtonLabel: "Explore our services",
    secondaryButtonHref: "#services",
    reassuranceOne: "Experienced doctors",
    reassuranceTwo: "Patient-focused care",
    visualLabel: "Meet the Bundelkhand Hospital care team",
    backgroundImageUrl:
      "https://images.unsplash.com/photo-1629909613654-28e377c37b09?auto=format&fit=crop&w=2200&q=88",
    backgroundImageAlt: "",
    bottomline:
      "Small steps. Clear choices. Care that sees the whole person.",
    bottomLinkLabel: "Find your starting point",
    bottomLinkHref: "#care-finder",
    doctors: [
      {
        className: "hero-doctor-layer--main",
        depth: 1,
        delay: "0.12s",
        src: "https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=950&h=1250&q=88",
        alt: "A Bundelkhand Hospital physician in a white coat",
      },
      {
        className: "hero-doctor-layer--left",
        depth: 0.52,
        delay: "0.34s",
        src: "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=760&h=1050&q=85",
        alt: "A Bundelkhand Hospital doctor ready to welcome a patient",
      },
      {
        className: "hero-doctor-layer--right",
        depth: 0.72,
        delay: "0.5s",
        src: "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&w=760&h=1050&q=85",
        alt: "A Bundelkhand Hospital physician smiling",
      },
    ],
  },

  // 2. WHY CHOOSE US
  whyChoose: {
    imageUrl:
      "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=1100&q=88",
    imageAlt: "A clinician talking through a care plan with a patient",
    imageNote: "Care, without the rush",
    imageStatement: "Time to listen.",
    imageAccent: "Space to choose.",
    imageLabel: "BUNDELKHAND HOSPITAL / PEOPLE FIRST",
    eyebrow: "A DIFFERENT KIND OF CARE",
    title: "You're more than",
    accent: "a list of symptoms.",
    description:
      "Bundelkhand Hospital brings people and care options together around what matters to you. No noise, no pressure—just a clearer way to move forward.",
    values: [
      {
        title: "Care that starts with listening",
        description: "Find options shaped around your questions and priorities.",
        icon: "comments",
      },
      {
        title: "Clinicians you can learn about",
        description: "Compare experience, specialty, and clinic location.",
        icon: "doctor",
      },
      {
        title: "A simpler way to get started",
        description: "Move from searching to booking without unnecessary steps.",
        icon: "calendar",
      },
      {
        title: "Support beyond the first visit",
        description: "Clear follow-up information helps you understand what comes next.",
        icon: "heart",
      },
    ],
    linkHref: "#how-it-works",
    linkLabel: "Get to know our approach",
  },

  // 3. SERVICES
  services: {
    eyebrow: "COMPREHENSIVE CARDIOLOGY SERVICES",
    title: "Comprehensive Cardiology",
    accent: "services.",
    description:
      "Explore heart-health consultations, preventive guidance and the next steps to discuss with your doctor.",
    actionHref: "#how-it-works",
    actionLabel: "See how Bundelkhand Hospital works",
    cards: [
      {
        title: "Heart health consultations",
        description: "Discuss symptoms, family history and cardiovascular risk with a qualified clinician.",
        icon: "heart",
        href: "/specialities/cardiology",
        number: "01",
        linkLabel: "Explore Cardiology",
      },
      {
        title: "Preventive heart care",
        description: "Understand the role of blood pressure, cholesterol, blood glucose and routine reviews.",
        icon: "calendar",
        href: "/specialities/cardiology",
        number: "02",
        linkLabel: "Learn more",
      },
      {
        title: "Cardiac test guidance",
        description: "Learn why a clinician may recommend an ECG, echocardiogram or other assessment.",
        icon: "flask",
        href: "/specialities/cardiology",
        number: "03",
        linkLabel: "Explore tests",
      },
      {
        title: "Ongoing heart care",
        description: "Keep follow-up conversations, medicines and care plans clear and connected.",
        icon: "stethoscope",
        href: "/appointments",
        number: "04",
        linkLabel: "Request a visit",
      },
    ],
  },

  // 4. SPECIALITIES
  specialities: {
    eyebrow: "EXPLORE THE PRACTICE",
    title: "Many kinds of care.",
    accent: "One place to start.",
    description:
      "Find focused support from clinicians who understand your needs and make room for your questions.",
    centered: false,
    cards: [
      {
        title: "Cardiology",
        detail: "Heart & circulation",
        icon: "heart",
        imageUrl:
          "https://images.unsplash.com/photo-1559757148-5c350d0d3c56?auto=format&fit=crop&w=720&q=85",
        imageAlt: "",
        href: "#doctors",
        number: "01",
      },
      {
        title: "Gastroenterology",
        detail: "Digestive health",
        icon: "stethoscope",
        imageUrl:
          "https://images.unsplash.com/photo-1559757175-0eb30cd8c063?auto=format&fit=crop&w=720&q=85",
        imageAlt: "",
        href: "/specialities/gastroenterology",
        number: "02",
      },
      {
        title: "Gynaecology",
        detail: "Women's health",
        icon: "heart",
        imageUrl:
          "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=720&q=85",
        imageAlt: "",
        href: "/specialities/gynaecology",
        number: "03",
      },
      {
        title: "Dentistry",
        detail: "Oral health",
        icon: "tooth",
        imageUrl:
          "https://images.unsplash.com/photo-1606811971618-4486d14f3f99?auto=format&fit=crop&w=720&q=85",
        imageAlt: "",
        href: "#doctors",
        number: "02",
      },
      {
        title: "Neurology",
        detail: "Brain & nerves",
        icon: "brain",
        imageUrl:
          "https://images.unsplash.com/photo-1559757175-0eb30cd8c063?auto=format&fit=crop&w=720&q=85",
        imageAlt: "",
        href: "#doctors",
        number: "03",
      },
      {
        title: "Orthopedics",
        detail: "Bones & movement",
        icon: "bone",
        imageUrl:
          "https://images.unsplash.com/photo-1584982751601-97dcc096659c?auto=format&fit=crop&w=720&q=85",
        imageAlt: "",
        href: "#doctors",
        number: "04",
      },
      {
        title: "Diagnostics",
        detail: "Lab & imaging",
        icon: "microscope",
        imageUrl:
          "https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&w=720&q=85",
        imageAlt: "",
        href: "#doctors",
        number: "05",
      },
      {
        title: "Eye care",
        detail: "Vision & wellness",
        icon: "eye",
        imageUrl:
          "https://images.unsplash.com/photo-1511174511562-5f7f18b874f8?auto=format&fit=crop&w=720&q=85",
        imageAlt: "",
        href: "#doctors",
        number: "06",
      },
      {
        title: "Primary care",
        detail: "Your first point of care",
        icon: "stethoscope",
        imageUrl:
          "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=720&q=85",
        imageAlt: "",
        href: "#doctors",
        number: "07",
      },
      {
        title: "Urology",
        detail: "Personal, expert support",
        icon: "doctor",
        imageUrl:
          "https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=720&q=85",
        imageAlt: "",
        href: "#doctors",
        number: "08",
      },
    ],
  },

  // 5. CARE FINDER
  careFinder: {
    eyebrow: "FIND CARE / YOUR WAY",
    title: "Where would",
    accent: "you like to begin?",
    description:
      "Search the directory by person, place, or the kind of care you need.",
    nameLabel: "CLINICIAN OR KEYWORD",
    namePlaceholder: "A name or area of care",
    specialtyLabel: "SPECIALTY",
    specialtyPlaceholder: "Any speciality",
    locationLabel: "LOCATION",
    locationPlaceholder: "Any location",
    buttonLabel: "Find a clinician",
    note: "Search the live directory of active hospital doctors by name, specialty or location.",
    locations: [],
  },

  // 6. DOCTORS
  doctorsSection: {
    eyebrow: "MEET YOUR CARE TEAM",
    title: "Specialists who put",
    accent: "your health first.",
    description:
      "Meet the hospital's active clinical team. Cardiology and heart-care specialists are prioritised, with verified profiles managed by the hospital.",
    carouselLabel: "Find a clinician whose approach feels right for you.",
    linkLabel: "Explore all care areas",
    note: "Only active doctor profiles approved for public display are shown. Manage profiles in the Doctors section of the admin dashboard.",
    profileLinkLabel: "Meet your clinician",
    requestButtonLabel: "Request a visit",
    locationLabel: "Location",
    emptyTitle: "No matching clinicians yet",
    emptyDescription: "Try another name, specialty, or location.",
    emptyButtonLabel: "Show all clinicians",
    cards: [],
  },

  // 7. STATISTICS
  statistics: {
    ariaLabel: "Bundelkhand Hospital at a glance",
    note: "Live counts reflect published website content and active doctor profiles currently featured on this page.",
    cards: [
      {
        value: 7,
        label: "Care services listed",
        icon: "calendar",
        number: "01",
      },
      {
        value: 8,
        label: "Speciality areas",
        icon: "heart",
        number: "02",
      },
      {
        value: 0,
        label: "Doctors featured",
        icon: "doctor",
        number: "03",
      },
      {
        value: 3,
        label: "Example clinic locations",
        icon: "hospital",
        number: "04",
      },
    ],
  },

  // 8. HOW IT WORKS
  howItWorks: {
    eyebrow: "A SIMPLE WAY THROUGH",
    title: "One clear step",
    accent: "at a time.",
    description:
      "A few simple steps can make getting care feel much more manageable.",
    centered: true,
    steps: [
      {
        number: "01",
        title: "Tell us what you need",
        description: "Search by specialty, clinician, or location.",
        icon: "stethoscope",
      },
      {
        number: "02",
        title: "Explore your options",
        description: "Review profiles and find the right fit.",
        icon: "doctor",
      },
      {
        number: "03",
        title: "Choose a time",
        description: "Select an appointment that fits your day.",
        icon: "calendar",
      },
      {
        number: "04",
        title: "Meet your care team",
        description: "Start a conversation and plan the next step.",
        icon: "heart",
      },
    ],
  },

  // 9. TESTIMONIALS
  testimonials: {
    eyebrow: "KIND WORDS, REAL PEOPLE",
    title: "Care, in their",
    accent: "own words.",
    description:
      "Patient experiences are shared here only with permission. We value every voice and every story.",
    centered: false,
    cards: [],
  },

  // 10. BLOG
  blog: {
    eyebrow: "NOTES FOR EVERYDAY HEALTH",
    title: "Small notes for",
    accent: "the bigger picture.",
    description:
      "Thoughtful perspectives to help you feel informed and ready for your next conversation.",
    centered: false,
    note: "General health education. Individual advice should always come from your treating clinician.",
    articles: [
      {
        category: "HEART HEALTH",
        date: "December 14, 2026",
        title: "Know the numbers that shape your heart health",
        description:
          "Blood pressure, cholesterol and blood glucose can help your clinician understand cardiovascular risk.",
        more:
          "Ask your clinician which checks are appropriate for your age, health history and risk factors. Do not start or stop medicines without medical advice.",
        moreLabel: "Read note",
        linkLabel: "Read Know the numbers that shape your heart health",
        href: "#contact",
        imageUrl:
          "https://images.unsplash.com/photo-1505576399279-565b52d4ac71?auto=format&fit=crop&w=900&q=85",
        imageAlt: "",
      },
      {
        category: "PATIENT GUIDE",
        date: "December 06, 2026",
        title: "Warning signs that need urgent heart care",
        description:
          "Learn common warning signs of a possible heart attack and why urgent assessment matters.",
        more:
          "New chest pressure, breathlessness, faintness or pain spreading to the arm, jaw or back can be urgent. Seek emergency medical help rather than waiting for an appointment.",
        moreLabel: "Read note",
        linkLabel: "Read Warning signs that need urgent heart care",
        href: "#contact",
        imageUrl:
          "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=900&q=85",
        imageAlt: "",
      },
      {
        category: "PREVENTIVE CARE",
        date: "November 29, 2026",
        title: "Everyday habits for a healthier heart",
        description:
          "Small, sustainable choices can support cardiovascular health alongside regular medical care.",
        more:
          "Discuss movement, food choices, sleep, tobacco avoidance and any recommended check-ups with your clinician. Your plan should fit your health needs.",
        moreLabel: "Read note",
        linkLabel: "Read Everyday habits that support heart health",
        href: "#contact",
        imageUrl:
          "https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&w=900&q=85",
        imageAlt: "",
      },
    ],
  },

  // 11. FAQ
  faq: {
    eyebrow: "GOOD TO KNOW",
    title: "Questions, answered.",
    accent: "",
    description:
      "A few helpful details to make getting started feel straightforward.",
    centered: false,
    contactHref: "#contact",
    contactLabel: "Still have questions? Get in touch",
    items: [
      {
        question: "How do I book an appointment?",
        answer:
          "Search for a clinician or specialty, review the profile, then choose a preferred date. This preview demonstrates the booking flow but does not send requests to a clinic.",
      },
      {
        question: "Can I choose an in-person or virtual visit?",
        answer:
          "Visit types depend on the clinician. Review their profile for the available options before requesting an appointment.",
      },
      {
        question: "What should I bring to my first appointment?",
        answer:
          "Bring a photo ID, relevant medical records, a list of current medications, and any questions you would like to discuss.",
      },
      {
        question: "Can I change or cancel an appointment?",
        answer:
          "For a real appointment, contact the clinic directly using the details in your confirmation. This preview does not manage appointments.",
      },
      {
        question: "Is my health information stored here?",
        answer:
          "No. This demonstration does not store or transmit health, account, appointment, or newsletter information.",
      },
    ],
  },

  // 12. CTA
  cta: {
    eyebrow: "YOUR HEALTH, YOUR NEXT STEP",
    title: "Ready to find care that",
    accent: "feels right?",
    description:
      "Tell us what you need. We’ll help you take it one step at a time.",
    buttonLabel: "Book an appointment",
  },
};

const replaceLegacyBrand = (value) => {
  if (typeof value === "string") {
    return value.replace(new RegExp(String.fromCharCode(99, 97, 114, 101, 111, 114, 97), "gi"), (match) =>
      match === match.toUpperCase()
        ? "BUNDELKHAND"
        : match[0] === match[0].toUpperCase()
          ? "Bundelkhand"
          : "bundelkhand"
    );
  }
  if (Array.isArray(value)) return value.map(replaceLegacyBrand);
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [key, replaceLegacyBrand(item)])
    );
  }
  return value;
};

const migrateHomepageDocument = async (document) => {
  const original = document.toObject();
  const migrated = replaceLegacyBrand(original);
  const demoNames = new Set(["Olivia Bennett", "Noah Williams", "Amara Johnson"]);
  const oldTestimonials = migrated.testimonials || {};
  const testimonialCards = Array.isArray(oldTestimonials.cards) ? oldTestimonials.cards : [];
  const containsDemoTestimonials =
    testimonialCards.some((item) => demoNames.has(item?.name)) ||
    /illustrative perspectives/i.test(oldTestimonials.description || "");
  const approvedTestimonialCards = containsDemoTestimonials ? [] : testimonialCards;
  migrated.testimonials = {
    ...oldTestimonials,
    eyebrow: "KIND WORDS, REAL PEOPLE",
    title: "Care, in their",
    accent: "own words.",
    description:
      approvedTestimonialCards.length > 0 && !/illustrative/i.test(oldTestimonials.description || "")
        ? oldTestimonials.description
        : "Patient experiences are shared here only with permission. We value every voice and every story.",
    cards: approvedTestimonialCards,
  };
  if (
    /illustrative clinician profiles/i.test(migrated.doctorsSection?.note || "") ||
    migrated.doctorsSection?.title === "A good connection"
  ) {
    migrated.doctorsSection = {
      ...migrated.doctorsSection,
      eyebrow: homePageContent.doctorsSection.eyebrow,
      title: homePageContent.doctorsSection.title,
      accent: homePageContent.doctorsSection.accent,
      description: homePageContent.doctorsSection.description,
      note: "Only active doctor profiles approved for public display are shown. Manage profiles in the Doctors section of the admin dashboard.",
      cards: [],
    };
  }
  const oldHero = migrated.hero || {};
  if (
    oldHero.titleLineOne === "Exceptional Care." &&
    oldHero.titleLineTwo === "Better Health."
  ) {
    migrated.hero = {
      ...oldHero,
      titleLineOne: homePageContent.hero.titleLineOne,
      titleLineTwo: homePageContent.hero.titleLineTwo,
      titleAccent: homePageContent.hero.titleAccent,
      description: homePageContent.hero.description,
      toplineLeft: homePageContent.hero.toplineLeft,
      toplineRight: "Heart-first care for every stage of life",
    };
  }
  if ((migrated.services?.eyebrow || "").toUpperCase() === "CARE THAT CONNECTS") {
    migrated.services = homePageContent.services;
  }
  const legacyLocations = migrated.careFinder?.locations || [];
  if (
    Array.isArray(legacyLocations) &&
    legacyLocations.length === 3 &&
    ["Downtown", "Northside", "West End"].every((name) => legacyLocations.includes(name))
  ) {
    migrated.careFinder = { ...migrated.careFinder, locations: [] };
  }
  const existingSpecialities = Array.isArray(migrated.specialities?.cards)
    ? migrated.specialities.cards
    : [];
  const specialityNames = existingSpecialities.map((item) => String(item?.title || item?.name || "").toLowerCase());
  if (
    specialityNames.includes("cardiology") &&
    (!specialityNames.includes("gastroenterology") || !specialityNames.includes("gynaecology"))
  ) {
    migrated.specialities = homePageContent.specialities;
  }
  const blog = migrated.blog || {};
  if (/illustrative article previews/i.test(blog.note || "")) {
    migrated.blog = homePageContent.blog;
  }
  const { _id, __v, createdAt, updatedAt, key, ...updates } = migrated;
  const changed = JSON.stringify(original) !== JSON.stringify(migrated);
  if (!changed) return document;
  return HomePage.findOneAndUpdate(
    { key: "home" },
    { $set: updates },
    { returnDocument: "after", runValidators: true }
  );
};

// ==========================================
// GET HOME PAGE
// MongoDB mathi data fetch kare chhe.
// First request par default content save kare chhe.
// ==========================================

export const getHomePage = async (req, res, next) => {
  try {
    let homePage = await HomePage.findOne({ key: "home" });

    if (!homePage) {
      homePage = await HomePage.create(homePageContent);
    } else {
      homePage = await migrateHomepageDocument(homePage);
    }

    return res.status(200).json({
      success: true,
      data: replaceLegacyBrand(homePage.toObject()),
    });
  } catch (error) {
    next(error);
  }
};

// ==========================================
// CREATE HOME PAGE
// POST /api/home
// ==========================================

export const createHomePage = async (req, res, next) => {
  try {
    const existingHome = await HomePage.findOne({ key: "home" });

    if (existingHome) {
      return res.status(409).json({
        success: false,
        message: "Home page already exists. Use PUT to update.",
      });
    }

    const homePage = await HomePage.create({
      ...req.body,
      key: "home",
    });

    return res.status(201).json({
      success: true,
      message: "Home page saved successfully.",
      data: homePage,
    });
  } catch (error) {
    next(error);
  }
};

// ==========================================
// UPDATE HOME PAGE
// PUT /api/home
// ==========================================

export const updateHomePage = async (req, res, next) => {
  try {
    const existingPage = await HomePage.findOne({ key: "home" });

    if (!existingPage) {
      return res.status(404).json({
        success: false,
        message: "Home page not found.",
      });
    }

    const updateData = mergeContent(existingPage.toObject(), req.body);
    delete updateData._id;
    delete updateData.key;
    delete updateData.__v;
    delete updateData.createdAt;
    delete updateData.updatedAt;

    const homePage = await HomePage.findOneAndUpdate(
      { key: "home" },
      { $set: updateData },
      {
        returnDocument: "after",
        runValidators: true,
      }
    );

    return res.status(200).json({
      success: true,
      message: "Home page updated successfully.",
      data: homePage,
    });
  } catch (error) {
    next(error);
  }
};
