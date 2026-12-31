
import mongoose from "mongoose";
import Appointment, { ENQUIRY_STATUSES } from "../models/Appointment.js";
import ContactMessage from "../models/ContactMessage.js";
import Doctor from "../models/Doctor.js";
import User from "../models/User.js";
import bcrypt from "bcryptjs";

// --------------------------------------------------
// HELPERS
// --------------------------------------------------

const escapeRegex = (value) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const parseBoolean = (value, fallback) => {
  if (value === undefined) return fallback;
  if (typeof value === "boolean") return value;
  if (value === "true" || value === "1") return true;
  if (value === "false" || value === "0") return false;
  return null;
};

const isValidDate = (value) =>
  !value ||
  (/^\d{4}-\d{2}-\d{2}$/.test(value) &&
    !Number.isNaN(
      new Date(`${value}T00:00:00.000Z`).getTime()
    ) &&
    new Date(`${value}T00:00:00.000Z`)
      .toISOString()
      .slice(0, 10) === value);

// --------------------------------------------------
// NORMALIZERS
// --------------------------------------------------

const normalizeAppointment = (item) => ({
  _id: item._id,
  recordType: "appointment",
  patientName: item.patientName,
  email: item.email,
  phone: item.phone,
  speciality: item.speciality || "",
  doctorId: item.assignedDoctorId || item.doctorId || null,
  doctorName: item.assignedDoctorName || item.doctorName || "",
  assignedDoctorId: item.assignedDoctorId || item.doctorId || null,
  assignedDoctorName: item.assignedDoctorName || item.doctorName || "",
  appointmentDate: item.appointmentDate || "",
  appointmentTime: item.appointmentTime || "",
  message: item.reason || "",
  subject: item.speciality
    ? `Appointment - ${item.speciality}`
    : "Appointment Request",
  status: item.status || "New",
  statusHistory: item.statusHistory || [],
  internalRemarks: item.internalRemarks || [],
  followUpNotes: item.followUpNotes || [],
  createdAt: item.createdAt,
  updatedAt: item.updatedAt,
});

const normalizeContact = (item) => {
  const linkedDoctor =
    item.doctorId && typeof item.doctorId === "object"
      ? item.doctorId
      : null;

  const linkedDoctorId = linkedDoctor?._id || item.doctorId || null;

  return {
    _id: item._id,
    recordType: "contact",
    patientName: item.name,
    email: item.email,
    phone: item.phone || "",
    speciality: item.speciality || "",
    doctorId: linkedDoctorId,
    doctorName: item.doctorName || linkedDoctor?.name || "",
    assignedDoctorId: linkedDoctorId,
    assignedDoctorName: item.doctorName || linkedDoctor?.name || "",
    appointmentDate: item.appointmentDate || "",
    appointmentTime: item.appointmentTime || "",
    message: item.message || "",
    subject: item.subject || "General Enquiry",
    status: item.status || "New",
    statusHistory: item.statusHistory || [],
    internalRemarks: item.internalRemarks || [],
    followUpNotes: item.followUpNotes || [],
    createdAt: item.createdAt,
    updatedAt: item.updatedAt,
  };
};

const findEnquiryRecord = async (id) => {
  if (!mongoose.Types.ObjectId.isValid(id)) return null;

  const appointment = await Appointment.findById(id);

  if (appointment) {
    return { model: "appointment", doc: appointment };
  }

  const contact = await ContactMessage.findById(id);

  if (contact) {
    return { model: "contact", doc: contact };
  }

  return null;
};

const normalizeFoundRecord = (found) =>
  found.model === "appointment"
    ? normalizeAppointment(found.doc.toObject())
    : normalizeContact(found.doc.toObject());

// --------------------------------------------------
// ADMIN OVERVIEW
// --------------------------------------------------

export const getAdminOverview = async (req, res, next) => {
  try {
    const [
      totalDoctors,
      totalPatients,
      totalAppointments,
      totalContacts,
      newAppointments,
      newContacts,
      assignedAppointments,
      assignedContacts,
      confirmedAppointments,
      confirmedContacts,
      completedAppointments,
      completedContacts,
      cancelledAppointments,
      cancelledContacts,
    ] = await Promise.all([
      Doctor.countDocuments({ active: true }),
      User.countDocuments({ role: "patient" }),
      Appointment.countDocuments(),
      ContactMessage.countDocuments(),

      Appointment.countDocuments({
        status: { $in: ["New", "Pending"] },
      }),
      ContactMessage.countDocuments({
        status: { $in: ["New", "Pending"] },
      }),

      Appointment.countDocuments({ status: "Assigned" }),
      ContactMessage.countDocuments({ status: "Assigned" }),

      Appointment.countDocuments({
        status: { $in: ["Appointment Confirmed", "Confirmed"] },
      }),
      ContactMessage.countDocuments({
        status: { $in: ["Appointment Confirmed", "Confirmed"] },
      }),

      Appointment.countDocuments({ status: "Completed" }),
      ContactMessage.countDocuments({ status: "Completed" }),

      Appointment.countDocuments({ status: "Cancelled" }),
      ContactMessage.countDocuments({ status: "Cancelled" }),
    ]);

    return res.status(200).json({
      success: true,
      data: {
        totalDoctors,
        totalPatients,
        totalEnquiries: totalAppointments + totalContacts,
        totalAppointments,
        newEnquiries: newAppointments + newContacts,
        assignedEnquiries: assignedAppointments + assignedContacts,
        confirmedAppointments:
          confirmedAppointments + confirmedContacts,
        completedAppointments:
          completedAppointments + completedContacts,
        cancelledAppointments:
          cancelledAppointments + cancelledContacts,
      },
    });
  } catch (error) {
    next(error);
  }
};

// --------------------------------------------------
// ENQUIRIES LIST
// --------------------------------------------------

export const getAdminEnquiries = async (req, res, next) => {
  try {
    const {
      search = "",
      doctorId = "",
      status = "",
      dateFrom = "",
      dateTo = "",
      recordType = "all",
      page = 1,
      limit = 10,
    } = req.query;

    if (!["all", "appointment", "contact"].includes(recordType)) {
      return res.status(400).json({
        success: false,
        message: "Invalid record type.",
      });
    }

    if (!isValidDate(dateFrom) || !isValidDate(dateTo)) {
      return res.status(400).json({
        success: false,
        message: "Invalid date filter.",
      });
    }

    if (dateFrom && dateTo && dateFrom > dateTo) {
      return res.status(400).json({
        success: false,
        message: "Start date cannot be after end date.",
      });
    }

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 10));

    const appointmentFilter = {};
    const contactFilter = {};

    if (String(search).trim()) {
      const regex = new RegExp(
        escapeRegex(String(search).trim()),
        "i"
      );

      appointmentFilter.$or = [
        { patientName: regex },
        { phone: regex },
        { email: regex },
        { doctorName: regex },
        { assignedDoctorName: regex },
        { speciality: regex },
      ];

      contactFilter.$or = [
        { name: regex },
        { phone: regex },
        { email: regex },
        { doctorName: regex },
        { subject: regex },
        { speciality: regex },
      ];
    }

    if (String(doctorId).trim()) {
      const cleanDoctorId = String(doctorId).trim();

      if (!mongoose.Types.ObjectId.isValid(cleanDoctorId)) {
        return res.status(400).json({
          success: false,
          message: "Invalid doctor filter ID.",
        });
      }

      const doctorObjectId = new mongoose.Types.ObjectId(cleanDoctorId);

      appointmentFilter.$and = [
        ...(appointmentFilter.$and || []),
        {
          $or: [
            { assignedDoctorId: doctorObjectId },
            { doctorId: cleanDoctorId },
          ],
        },
      ];

      contactFilter.doctorId = doctorObjectId;
    }

    if (String(status).trim()) {
      appointmentFilter.status = String(status).trim();
      contactFilter.status = String(status).trim();
    }

    if (dateFrom || dateTo) {
      const dateQuery = {};

      if (dateFrom) {
        dateQuery.$gte = new Date(`${dateFrom}T00:00:00.000Z`);
      }

      if (dateTo) {
        dateQuery.$lte = new Date(`${dateTo}T23:59:59.999Z`);
      }

      appointmentFilter.createdAt = dateQuery;
      contactFilter.createdAt = dateQuery;
    }

    const fetchAppointments =
      recordType === "all" || recordType === "appointment"
        ? Appointment.find(appointmentFilter)
            .sort({ createdAt: -1 })
            .lean()
        : Promise.resolve([]);

    const fetchContacts =
      recordType === "all" || recordType === "contact"
        ? ContactMessage.find(contactFilter)
            .populate("doctorId", "name specialty")
            .sort({ createdAt: -1 })
            .lean()
        : Promise.resolve([]);

    const [appointments, contacts] = await Promise.all([
      fetchAppointments,
      fetchContacts,
    ]);

    const combined = [
      ...appointments.map(normalizeAppointment),
      ...contacts.map(normalizeContact),
    ].sort(
      (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
    );

    const total = combined.length;
    const totalPages = Math.max(1, Math.ceil(total / limitNum));
    const start = (pageNum - 1) * limitNum;

    return res.status(200).json({
      success: true,
      data: combined.slice(start, start + limitNum),
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages,
      },
    });
  } catch (error) {
    next(error);
  }
};

// --------------------------------------------------
// ENQUIRY DETAIL
// --------------------------------------------------

export const getAdminEnquiryById = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid enquiry ID.",
      });
    }

    const found = await findEnquiryRecord(id);

    if (!found) {
      return res.status(404).json({
        success: false,
        message: "Enquiry not found.",
      });
    }

    return res.status(200).json({
      success: true,
      data: normalizeFoundRecord(found),
    });
  } catch (error) {
    next(error);
  }
};

// --------------------------------------------------
// ASSIGN / REASSIGN DOCTOR
// --------------------------------------------------

export const assignEnquiryDoctor = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { doctorId, remarks = "" } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid enquiry ID.",
      });
    }

    if (!doctorId || !mongoose.Types.ObjectId.isValid(doctorId)) {
      return res.status(400).json({
        success: false,
        message: "Please select a valid doctor.",
      });
    }

    const doctor = await Doctor.findOne({
      _id: doctorId,
      active: true,
    }).lean();

    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: "Selected doctor not found or inactive.",
      });
    }

    const found = await findEnquiryRecord(id);

    if (!found) {
      return res.status(404).json({
        success: false,
        message: "Enquiry not found.",
      });
    }

    const doc = found.doc;
    const previousStatus = doc.status || "New";

    const previousDoctor =
      found.model === "appointment"
        ? doc.assignedDoctorName || doc.doctorName
        : doc.doctorName;

    const nextStatus =
      previousStatus === "New" || previousStatus === "Pending"
        ? "Assigned"
        : previousStatus;

    if (found.model === "appointment") {
      doc.assignedDoctorId = doctor._id;
      doc.assignedDoctorName = doctor.name;
      doc.doctorId = String(doctor._id);
      doc.doctorName = doctor.name;
    } else {
      doc.doctorId = doctor._id;
      doc.doctorName = doctor.name;
    }

    if (doctor.specialty) {
      doc.speciality = doctor.specialty;
    }

    doc.status = nextStatus;

    doc.statusHistory.push({
      previousStatus,
      newStatus: nextStatus,
      updatedBy: req.user?._id || null,
      updatedByName: req.user?.name || "",
      updatedByRole: req.user?.role || "admin",
      remarks:
        String(remarks || "").trim() ||
        (previousDoctor
          ? `Reassigned from ${previousDoctor} to ${doctor.name}`
          : `Assigned to ${doctor.name}`),
      updatedAt: new Date(),
    });

    await doc.save();

    return res.status(200).json({
      success: true,
      message: `Enquiry assigned to ${doctor.name}.`,
      data: normalizeFoundRecord(found),
    });
  } catch (error) {
    next(error);
  }
};

// --------------------------------------------------
// ENQUIRY STATUS
// --------------------------------------------------

export const updateAdminEnquiryStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status, remarks = "" } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid enquiry ID.",
      });
    }

    if (!ENQUIRY_STATUSES.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid enquiry status.",
      });
    }

    const found = await findEnquiryRecord(id);

    if (!found) {
      return res.status(404).json({
        success: false,
        message: "Enquiry not found.",
      });
    }

    const doc = found.doc;
    const previousStatus = doc.status || "New";

    doc.status = status;

    doc.statusHistory.push({
      previousStatus,
      newStatus: status,
      updatedBy: req.user?._id || null,
      updatedByName: req.user?.name || "",
      updatedByRole: req.user?.role || "admin",
      remarks: String(remarks || "").trim(),
      updatedAt: new Date(),
    });

    await doc.save();

    return res.status(200).json({
      success: true,
      message: "Enquiry status updated successfully.",
      data: normalizeFoundRecord(found),
    });
  } catch (error) {
    next(error);
  }
};

// --------------------------------------------------
// INTERNAL REMARKS
// --------------------------------------------------

export const addAdminEnquiryRemark = async (req, res, next) => {
  try {
    const { id } = req.params;
    const note = String(req.body.note || "").trim();

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid enquiry ID.",
      });
    }

    if (!note || note.length > 2000) {
      return res.status(400).json({
        success: false,
        message: "Remark must contain between 1 and 2000 characters.",
      });
    }

    const found = await findEnquiryRecord(id);

    if (!found) {
      return res.status(404).json({
        success: false,
        message: "Enquiry not found.",
      });
    }

    found.doc.internalRemarks.push({
      note,
      addedBy: req.user?._id || null,
      addedByName: req.user?.name || "",
      addedByRole: req.user?.role || "admin",
      createdAt: new Date(),
    });

    await found.doc.save();

    return res.status(201).json({
      success: true,
      message: "Internal remark added.",
      data: normalizeFoundRecord(found),
    });
  } catch (error) {
    next(error);
  }
};

// --------------------------------------------------
// ENQUIRY HISTORY
// --------------------------------------------------

export const getAdminEnquiryHistory = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid enquiry ID.",
      });
    }

    const found = await findEnquiryRecord(id);

    if (!found) {
      return res.status(404).json({
        success: false,
        message: "Enquiry not found.",
      });
    }

    return res.status(200).json({
      success: true,
      data: found.doc.statusHistory || [],
    });
  } catch (error) {
    next(error);
  }
};

// --------------------------------------------------
// DOCTORS LIST AND LINKED ACCOUNTS
// --------------------------------------------------

export const getAdminDoctors = async (req, res, next) => {
  try {
    const [doctors, doctorUsers] = await Promise.all([
      Doctor.find().sort({ createdAt: -1 }).lean(),
      User.find({ role: "doctor" })
        .select("_id name email role doctorId isActive createdAt")
        .sort({ createdAt: -1 })
        .lean(),
    ]);

    const userByDoctorId = new Map();

    doctorUsers.forEach((user) => {
      if (user.doctorId) {
        userByDoctorId.set(String(user.doctorId), user);
      }
    });

    const enrichedDoctors = doctors.map((doctor) => ({
      ...doctor,
      linkedUser: userByDoctorId.get(String(doctor._id)) || null,
    }));

    return res.status(200).json({
      success: true,
      data: {
        doctors: enrichedDoctors,
        doctorUsers,
      },
    });
  } catch (error) {
    next(error);
  }
};

// --------------------------------------------------
// CREATE DOCTOR
// --------------------------------------------------

export const createAdminDoctor = async (req, res, next) => {
  try {
    const {
      name,
      specialty,
      bio = "",
      qualifications = "",
      experience = "",
      location = "",
      consultationDetails = "",
      imageUrl = "",
      availableSlots = [],
      showOnCareTeam = true,
      careTeamOrder = 0,
    } = req.body;

    const available = parseBoolean(req.body.available, true);
    const showOnCareTeamValue = parseBoolean(showOnCareTeam, true);
    const orderValue = Number(careTeamOrder);

    if (!String(name || "").trim() || !String(specialty || "").trim()) {
      return res.status(400).json({
        success: false,
        message: "Doctor name and specialty are required.",
      });
    }

    if (available === null || showOnCareTeamValue === null) {
      return res.status(400).json({
        success: false,
        message: "Invalid doctor availability or Care Team visibility value.",
      });
    }

    if (!Number.isInteger(orderValue) || orderValue < 0) {
      return res.status(400).json({
        success: false,
        message: "Care Team display order must be a non-negative number.",
      });
    }

    if (!Array.isArray(availableSlots)) {
      return res.status(400).json({
        success: false,
        message: "Available slots must be an array.",
      });
    }

    const doctor = await Doctor.create({
      name: String(name).trim(),
      specialty: String(specialty).trim(),
      bio: String(bio).trim(),
      qualifications: String(qualifications).trim(),
      experience: String(experience).trim(),
      location: String(location).trim(),
      consultationDetails: String(consultationDetails).trim(),
      imageUrl: String(imageUrl).trim(),
      doctorImage: String(imageUrl).trim(),
      available,
      availableSlots,
      active: true,
      showOnCareTeam: showOnCareTeamValue,
      careTeamOrder: orderValue,
    });

    return res.status(201).json({
      success: true,
      message: "Doctor profile created successfully.",
      data: doctor,
    });
  } catch (error) {
    next(error);
  }
};

// --------------------------------------------------
// UPDATE DOCTOR
// --------------------------------------------------

export const updateAdminDoctor = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid doctor ID.",
      });
    }

    const allowed = [
      "name",
      "specialty",
      "bio",
      "qualifications",
      "experience",
      "location",
      "consultationDetails",
      "imageUrl",
      "available",
      "availableSlots",
      "active",
      "showOnCareTeam",
      "careTeamOrder",
    ];

    const updates = {};

    for (const key of allowed) {
      if (req.body[key] !== undefined) {
        updates[key] = req.body[key];
      }
    }

    for (const key of ["available", "active", "showOnCareTeam"]) {
      if (updates[key] !== undefined) {
        updates[key] = parseBoolean(updates[key]);

        if (updates[key] === null) {
          return res.status(400).json({
            success: false,
            message: `Invalid ${key} value.`,
          });
        }
      }
    }

    if (updates.careTeamOrder !== undefined) {
      updates.careTeamOrder = Number(updates.careTeamOrder);

      if (
        !Number.isInteger(updates.careTeamOrder) ||
        updates.careTeamOrder < 0
      ) {
        return res.status(400).json({
          success: false,
          message: "Care Team display order must be a non-negative number.",
        });
      }
    }

    if (
      updates.availableSlots !== undefined &&
      !Array.isArray(updates.availableSlots)
    ) {
      return res.status(400).json({
        success: false,
        message: "Available slots must be an array.",
      });
    }

    if (updates.imageUrl !== undefined) {
      updates.doctorImage = updates.imageUrl;
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid doctor updates provided.",
      });
    }

    const doctor = await Doctor.findByIdAndUpdate(
      id,
      { $set: updates },
      { returnDocument: "after", runValidators: true }
    );

    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: "Doctor not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Doctor profile updated.",
      data: doctor,
    });
  } catch (error) {
    next(error);
  }
};

// --------------------------------------------------
// LINK / UNLINK DOCTOR LOGIN ACCOUNT
// --------------------------------------------------

export const linkDoctorUser = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { userId } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid doctor ID.",
      });
    }

    const doctor = await Doctor.findById(id);

    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: "Doctor not found.",
      });
    }

    if (!userId) {
      await User.updateMany(
        { doctorId: doctor._id },
        { $set: { doctorId: null } }
      );

      return res.status(200).json({
        success: true,
        message: "Doctor user unlinked.",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID.",
      });
    }

    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User account not found.",
      });
    }

    if (user.role !== "doctor") {
      return res.status(400).json({
        success: false,
        message: "Only doctor accounts can be linked.",
      });
    }

    await User.updateMany(
      {
        $or: [
          { _id: user._id },
          { doctorId: doctor._id },
        ],
      },
      { $set: { doctorId: null } }
    );

    user.doctorId = doctor._id;
    await user.save();

    return res.status(200).json({
      success: true,
      message: `User ${user.name} linked to ${doctor.name}.`,
      data: {
        userId: user._id,
        doctorId: doctor._id,
      },
    });
  } catch (error) {
    next(error);
  }
};

// --------------------------------------------------
// CREATE DOCTOR LOGIN ACCOUNT
// --------------------------------------------------

export const createAdminDoctorAccount = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, email, password } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid doctor ID.",
      });
    }

    if (!name?.trim() || !email?.trim() || !password) {
      return res.status(400).json({
        success: false,
        message: "Name, email and password are required.",
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must contain at least 8 characters.",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(normalizedEmail)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email.",
      });
    }

    const doctor = await Doctor.findById(id);

    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: "Doctor profile not found.",
      });
    }

    const existingLink = await User.findOne({
      doctorId: doctor._id,
      role: "doctor",
    });

    if (existingLink) {
      return res.status(409).json({
        success: false,
        message: "This doctor already has a linked login account.",
      });
    }

    const existingUser = await User.findOne({
      email: normalizedEmail,
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "This email is already registered. Use another email.",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      role: "doctor",
      doctorId: doctor._id,
      isActive: true,
    });

    return res.status(201).json({
      success: true,
      message: `Doctor account created and linked to ${doctor.name}.`,
      data: {
        userId: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        doctorId: user.doctorId,
        isActive: user.isActive,
      },
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "This email is already registered.",
      });
    }

    next(error);
  }
};

// --------------------------------------------------
// USERS LIST
// --------------------------------------------------

export const getAdminUsers = async (req, res, next) => {
  try {
    const users = await User.find({
      role: { $in: ["admin", "patient"] },
    })
      .select("-password")
      .sort({ createdAt: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      data: users,
    });
  } catch (error) {
    next(error);
  }
};

// --------------------------------------------------
// UPDATE USER ACCOUNT STATUS
// --------------------------------------------------

export const updateAdminUser = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID.",
      });
    }

    if (
      req.body.role !== undefined ||
      req.body.doctorId !== undefined
    ) {
      return res.status(403).json({
        success: false,
        message: "Role and doctor linking cannot be changed here.",
      });
    }

    if (typeof req.body.isActive !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "A valid account status is required.",
      });
    }

    const existingUser = await User.findById(id).select(
      "role isActive"
    );

    if (!existingUser) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    if (!["admin", "patient"].includes(existingUser.role)) {
      return res.status(403).json({
        success: false,
        message: "This account cannot be updated from Users.",
      });
    }

    if (
      String(existingUser._id) === String(req.user?._id) &&
      req.body.isActive === false
    ) {
      return res.status(403).json({
        success: false,
        message: "You cannot deactivate your own account.",
      });
    }

    if (
      existingUser.role === "admin" &&
      req.body.isActive === false
    ) {
      return res.status(403).json({
        success: false,
        message: "Admin account cannot be deactivated here.",
      });
    }

    const user = await User.findByIdAndUpdate(
      id,
      { $set: { isActive: req.body.isActive } },
      {
        returnDocument: "after",
        runValidators: true,
      }
    ).select("-password");

    return res.status(200).json({
      success: true,
      message: "User account status updated successfully.",
      data: user,
    });
  } catch (error) {
    next(error);
  }
};
