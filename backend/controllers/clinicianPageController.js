
import ClinicianPage from "../models/ClinicianPage.js";
import Doctor from "../models/Doctor.js";
import { mergeContent } from "../utils/mergeContent.js";

const defaultContent = {
  hero: {
    eyebrow: "YOUR HEALTH, OUR PRIORITY",
    title: "Find the right clinician for your health.",
    description:
      "Quality care begins with the right connection. Explore our healthcare professionals and find someone who understands your needs.",
    image:
      "https://images.unsplash.com/photo-1551076805-e1869033e561?w=1000",
    points: ["Patient-first approach", "Trusted care team"],
    buttonText: "Find your clinician",
  },
  search: {
    eyebrow: "START YOUR SEARCH",
    title: "Who are you looking for?",
    description: "Search by clinician name or medical speciality.",
    placeholder: "Search clinician or speciality...",
    buttonText: "Search",
  },
  specialities: [
    {
      id: "cardiology",
      name: "Cardiology",
      description: "Heart & circulation care",
      icon: "heart",
      image: "https://images.unsplash.com/photo-1559757148-5c350d0d3c56",
    },
    {
      id: "neurology",
      name: "Neurology",
      description: "Brain & nervous system",
      icon: "brain",
      image: "https://images.unsplash.com/photo-1559757175-0eb30cd8c063",
    },
    {
      id: "orthopedics",
      name: "Orthopedics",
      description: "Bones, joints & muscles",
      icon: "bone",
      image: "https://images.unsplash.com/photo-1584982751601-97dcc096659c",
    },
    {
      id: "dental-care",
      name: "Dental Care",
      description: "Healthy teeth & gums",
      icon: "tooth",
      image: "https://images.unsplash.com/photo-1606811971618-4486d14f3f99",
    },
    {
      id: "ophthalmology",
      name: "Ophthalmology",
      description: "Eye & vision care",
      icon: "eye",
      image: "https://images.unsplash.com/photo-1511174511562-5f7f18b874f8",
    },
    {
      id: "general-medicine",
      name: "General Medicine",
      description: "Everyday health needs",
      icon: "stethoscope",
      image: "https://images.unsplash.com/photo-1666214280557-f1b5022eb634",
    },
  ],
  clinicians: [],
  clinicianSection: {
    eyebrow: "MEET OUR CARE TEAM",
    title: "People behind your care.",
    description:
      "Get to know the professionals who put your health first.",
    cardTag: "Bundelkhand Hospital clinician",
    profileButton: "Explore profile",
  },
  cta: {
    eyebrow: "WE ARE HERE TO HELP",
    title: "Not sure where to start?",
    description:
      "Let us help you take the next step towards the care you need.",
    buttonText: "Request an appointment",
  },
};

// Fetch live clinician profiles from the Doctor collection.
const getLiveClinicians = async () => {
  const doctors = await Doctor.find({ active: true, showOnCareTeam: { $ne: false } })
    .sort({ careTeamOrder: 1, createdAt: -1 })
    .lean();

  return doctors.map((doctor) => {
    const image = doctor.doctorImage || doctor.imageUrl || "";

    return {
      _id: doctor._id,
      id: doctor._id.toString(),
      name: doctor.name || "",
      specialty: doctor.specialty || "",
      department: doctor.department
        ? doctor.department.toString()
        : null,
      departmentName: "",
      bio: doctor.bio || "",
      qualifications: doctor.qualifications || "",
      experience: doctor.experience || "",
      location: doctor.location || "",
      consultationDetails: doctor.consultationDetails || "",
      image,
      imageUrl: image,
      doctorImage: image,
      available: Boolean(doctor.available),
      availableSlots: doctor.availableSlots || [],
      active: Boolean(doctor.active),
      showOnCareTeam: doctor.showOnCareTeam ?? true,
      careTeamOrder: doctor.careTeamOrder ?? 0,
    };
  });
};

// Public clinician page API
export const getClinicianPage = async (req, res, next) => {
  try {
    const page = await ClinicianPage.findOne({
      key: "find-clinician",
    }).lean();

    if (!page) {
      return res.status(404).json({
        success: false,
        message: "Clinician page content not found. Initialize it first.",
      });
    }

    const clinicians = await getLiveClinicians();

    const specialityImageMap = {
      cardiology: "https://images.unsplash.com/photo-1559757148-5c350d0d3c56",
      neurology: "https://images.unsplash.com/photo-1559757175-0eb30cd8c063",
      orthopedics: "https://images.unsplash.com/photo-1584982751601-97dcc096659c",
      "dental care": "https://images.unsplash.com/photo-1606811971618-4486d14f3f99",
      dentistry: "https://images.unsplash.com/photo-1606811971618-4486d14f3f99",
      ophthalmology: "https://images.unsplash.com/photo-1511174511562-5f7f18b874f8",
      "eye care": "https://images.unsplash.com/photo-1511174511562-5f7f18b874f8",
      "general medicine": "https://images.unsplash.com/photo-1666214280557-f1b5022eb634",
      "primary care": "https://images.unsplash.com/photo-1666214280557-f1b5022eb634",
      gastroenterologist: "https://images.unsplash.com/photo-1579684385127-1ef15d508118",
      gastroenterology: "https://images.unsplash.com/photo-1579684385127-1ef15d508118",
      gynaecologist: "https://images.unsplash.com/photo-1551076805-e1869033e561",
      gynecologist: "https://images.unsplash.com/photo-1551076805-e1869033e561",
      gynaecology: "https://images.unsplash.com/photo-1551076805-e1869033e561",
      gynecology: "https://images.unsplash.com/photo-1551076805-e1869033e561",
      diagnostics: "https://images.unsplash.com/photo-1579684385127-1ef15d508118",
      urology: "https://images.unsplash.com/photo-1576091160550-2173dba999ef",
    };

    const enrichedSpecialities = Array.isArray(page.content?.specialities)
      ? page.content.specialities.map((item) => ({
          ...item,
          image:
            item.image ||
            specialityImageMap[(item.name || "").trim().toLowerCase()] ||
            "",
        }))
      : [];

    return res.status(200).json({
      success: true,
      data: {
        ...page.content,
        specialities: enrichedSpecialities,
        clinicians,
      },
    });
  } catch (error) {
    next(error);
  }
};

// Admin: initialize clinician page content
export const initializeClinicianPage = async (req, res, next) => {
  try {
    const existing = await ClinicianPage.findOne({
      key: "find-clinician",
    });

    if (existing) {
      return res.status(409).json({
        success: false,
        message: "Clinician page already exists",
      });
    }

    const page = await ClinicianPage.create({
      key: "find-clinician",
      content: defaultContent,
    });

    return res.status(201).json({
      success: true,
      message: "Clinician page initialized successfully",
      data: page.content,
    });
  } catch (error) {
    next(error);
  }
};

// Admin: update page content (doctor profiles are managed separately)
export const updateClinicianPage = async (req, res, next) => {
  try {
    const content = {
      ...(req.body.content || req.body),
    };

    if (
      !content ||
      typeof content !== "object" ||
      Array.isArray(content)
    ) {
      return res.status(400).json({
        success: false,
        message: "Valid content object is required",
      });
    }

    // Never replace live Doctor records through page content.
    delete content.clinicians;

    const page = await ClinicianPage.findOne({
      key: "find-clinician",
    });

    if (!page) {
      return res.status(404).json({
        success: false,
        message: "Clinician page not found. Initialize it first.",
      });
    }

    page.content = mergeContent(
      page.content.toObject?.() ?? page.content,
      content
    );

    await page.save();

    const clinicians = await getLiveClinicians();

    const savedContent =
      page.content.toObject?.() ?? page.content;

    return res.status(200).json({
      success: true,
      message: "Clinician page updated successfully",
      data: {
        ...savedContent,
        clinicians,
      },
    });
  } catch (error) {
    next(error);
  }
};
