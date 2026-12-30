
import mongoose from "mongoose";
import Appointment, {
  DOCTOR_PERMITTED_STATUSES,
} from "../models/Appointment.js";
import ContactMessage from "../models/ContactMessage.js";

// Strict appointment ownership:
// Only the currently assigned doctor can access an appointment.
// Legacy doctorId is intentionally NOT used for authorization.
const buildAppointmentOwnershipFilter = (doctorId) => ({
  assignedDoctorId: doctorId,
});

const sanitizeAppointmentForDoctor = (item) => ({
  _id: item._id,
  recordType: "appointment",
  patientName: item.patientName,
  email: item.email,
  phone: item.phone,
  speciality: item.speciality || "",
  doctorId: item.assignedDoctorId || item.doctorId,
  doctorName: item.assignedDoctorName || item.doctorName,
  assignedDoctorId: item.assignedDoctorId || null,
  assignedDoctorName: item.assignedDoctorName || "",
  appointmentDate: item.appointmentDate || "",
  appointmentTime: item.appointmentTime || "",
  message: item.reason || "",
  subject: item.speciality
    ? `Appointment - ${item.speciality}`
    : "Appointment Request",
  status: item.status || "New",
  statusHistory: item.statusHistory || [],
  followUpNotes: item.followUpNotes || [],
  createdAt: item.createdAt,
  updatedAt: item.updatedAt,
});

const sanitizeContactForDoctor = (item) => ({
  _id: item._id,
  recordType: "contact",
  patientName: item.name,
  email: item.email,
  phone: item.phone || "",
  speciality: item.speciality || "",
  doctorId: item.doctorId,
  doctorName: item.doctorName || "",
  appointmentDate: item.appointmentDate || "",
  appointmentTime: item.appointmentTime || "",
  message: item.message || "",
  subject: item.subject || "General Enquiry",
  status: item.status || "New",
  statusHistory: item.statusHistory || [],
  followUpNotes: item.followUpNotes || [],
  createdAt: item.createdAt,
  updatedAt: item.updatedAt,
});

// Find only records belonging to the logged-in doctor.
const findOwnedRecord = async (id, doctorObjId) => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return null;
  }

  const appointment = await Appointment.findOne({
    _id: id,
    assignedDoctorId: doctorObjId,
  });

  if (appointment) {
    return {
      model: "appointment",
      doc: appointment,
    };
  }

  const contact = await ContactMessage.findOne({
    _id: id,
    doctorId: doctorObjId,
  });

  if (contact) {
    return {
      model: "contact",
      doc: contact,
    };
  }

  return null;
};

// GET /api/doctor-panel/dashboard
export const getDoctorDashboard = async (req, res, next) => {
  try {
    const doctorId = req.doctor._id;

    const apptFilter = buildAppointmentOwnershipFilter(doctorId);
    const contactFilter = { doctorId };

    const [appointments, contacts] = await Promise.all([
      Appointment.find(apptFilter)
        .sort({ createdAt: -1 })
        .lean(),

      ContactMessage.find(contactFilter)
        .sort({ createdAt: -1 })
        .lean(),
    ]);

    const combined = [
      ...appointments.map(sanitizeAppointmentForDoctor),
      ...contacts.map(sanitizeContactForDoctor),
    ].sort(
      (a, b) =>
        new Date(b.createdAt) - new Date(a.createdAt)
    );

    const stats = {
      totalEnquiries: combined.length,
      totalAppointments: appointments.length,

      newOrAssigned: combined.filter((e) =>
        ["New", "Pending", "Assigned"].includes(e.status)
      ).length,

      contacted: combined.filter(
        (e) => e.status === "Contacted"
      ).length,

      followUp: combined.filter(
        (e) => e.status === "Follow-up"
      ).length,

      confirmed: combined.filter((e) =>
        ["Appointment Confirmed", "Confirmed"].includes(e.status)
      ).length,

      completed: combined.filter(
        (e) => e.status === "Completed"
      ).length,

      cancelled: combined.filter(
        (e) => e.status === "Cancelled"
      ).length,
    };

    return res.status(200).json({
      success: true,
      data: {
        doctor: req.doctor,
        stats,
        recentEnquiries: combined.slice(0, 5),
      },
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/doctor-panel/enquiries
export const getDoctorEnquiries = async (req, res, next) => {
  try {
    const doctorId = req.doctor._id;

    const {
      search = "",
      status = "",
      dateFrom = "",
      dateTo = "",
      page = 1,
      limit = 10,
    } = req.query;

    const pageNum = Math.max(
      1,
      parseInt(page, 10) || 1
    );

    const limitNum = Math.min(
      100,
      Math.max(1, parseInt(limit, 10) || 10)
    );

    const apptFilter = {
      ...buildAppointmentOwnershipFilter(doctorId),
    };

    const contactFilter = { doctorId };

    if (String(search).trim()) {
      const escapedSearch = String(search)
        .trim()
        .replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

      const regex = new RegExp(escapedSearch, "i");

      apptFilter.$and = [
        {
          $or: [
            { patientName: regex },
            { phone: regex },
            { email: regex },
            { reason: regex },
          ],
        },
      ];

      contactFilter.$or = [
        { name: regex },
        { phone: regex },
        { email: regex },
        { message: regex },
        { subject: regex },
      ];
    }

    if (String(status).trim()) {
      apptFilter.status = String(status).trim();
      contactFilter.status = String(status).trim();
    }

    if (dateFrom || dateTo) {
      const dateQuery = {};

      if (dateFrom) {
        dateQuery.$gte = new Date(
          `${dateFrom}T00:00:00.000Z`
        );
      }

      if (dateTo) {
        dateQuery.$lte = new Date(
          `${dateTo}T23:59:59.999Z`
        );
      }

      apptFilter.createdAt = dateQuery;
      contactFilter.createdAt = dateQuery;
    }

    const [appointments, contacts] = await Promise.all([
      Appointment.find(apptFilter)
        .sort({ createdAt: -1 })
        .lean(),

      ContactMessage.find(contactFilter)
        .sort({ createdAt: -1 })
        .lean(),
    ]);

    const combined = [
      ...appointments.map(sanitizeAppointmentForDoctor),
      ...contacts.map(sanitizeContactForDoctor),
    ].sort(
      (a, b) =>
        new Date(b.createdAt) - new Date(a.createdAt)
    );

    const total = combined.length;
    const totalPages = Math.max(
      1,
      Math.ceil(total / limitNum)
    );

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

// GET /api/doctor-panel/enquiries/:id
export const getDoctorEnquiryById = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid enquiry ID.",
      });
    }

    const owned = await findOwnedRecord(
      id,
      req.doctor._id
    );

    if (!owned) {
      return res.status(404).json({
        success: false,
        message: "Enquiry not found or access denied.",
      });
    }

    const data =
      owned.model === "appointment"
        ? sanitizeAppointmentForDoctor(
            owned.doc.toObject()
          )
        : sanitizeContactForDoctor(
            owned.doc.toObject()
          );

    return res.status(200).json({
      success: true,
      data,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/doctor-panel/appointments
export const getDoctorAppointments = async (req, res, next) => {
  try {
    const doctorId = req.doctor._id;

    const {
      search = "",
      status = "",
      date = "",
      page = 1,
      limit = 10,
    } = req.query;

    const pageNum = Math.max(
      1,
      parseInt(page, 10) || 1
    );

    const limitNum = Math.min(
      100,
      Math.max(1, parseInt(limit, 10) || 10)
    );

    const filter = {
      ...buildAppointmentOwnershipFilter(doctorId),
    };

    if (String(search).trim()) {
      const escapedSearch = String(search)
        .trim()
        .replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

      const regex = new RegExp(escapedSearch, "i");

      filter.$and = [
        {
          $or: [
            { patientName: regex },
            { phone: regex },
            { email: regex },
          ],
        },
      ];
    }

    if (String(status).trim()) {
      filter.status = String(status).trim();
    }

    if (String(date).trim()) {
      filter.appointmentDate = String(date).trim();
    }

    const [total, appointments] = await Promise.all([
      Appointment.countDocuments(filter),

      Appointment.find(filter)
        .sort({ createdAt: -1 })
        .skip((pageNum - 1) * limitNum)
        .limit(limitNum)
        .lean(),
    ]);

    return res.status(200).json({
      success: true,
      data: appointments.map(
        sanitizeAppointmentForDoctor
      ),
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.max(
          1,
          Math.ceil(total / limitNum)
        ),
      },
    });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/doctor-panel/enquiries/:id/status
export const updateDoctorEnquiryStatus = async (
  req,
  res,
  next
) => {
  try {
    const { id } = req.params;
    const { status, remarks = "" } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid enquiry ID.",
      });
    }

    if (!DOCTOR_PERMITTED_STATUSES.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Doctors may only set statuses: ${DOCTOR_PERMITTED_STATUSES.join(", ")}.`,
      });
    }

    const owned = await findOwnedRecord(
      id,
      req.doctor._id
    );

    if (!owned) {
      return res.status(404).json({
        success: false,
        message: "Enquiry not found or access denied.",
      });
    }

    const doc = owned.doc;
    const previousStatus = doc.status;

    doc.status = status;

    doc.statusHistory.push({
      previousStatus,
      newStatus: status,
      updatedBy: req.user._id,
      updatedByName: req.user.name,
      updatedByRole: "doctor",
      remarks: String(remarks || "").trim(),
      updatedAt: new Date(),
    });

    await doc.save();

    const data =
      owned.model === "appointment"
        ? sanitizeAppointmentForDoctor(
            doc.toObject()
          )
        : sanitizeContactForDoctor(
            doc.toObject()
          );

    return res.status(200).json({
      success: true,
      message: `Status updated to ${status}.`,
      data,
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/doctor-panel/enquiries/:id/follow-up-notes
export const addDoctorFollowUpNote = async (
  req,
  res,
  next
) => {
  try {
    const { id } = req.params;
    const { note } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid enquiry ID.",
      });
    }

    if (
      typeof note !== "string" ||
      !note.trim() ||
      note.trim().length > 2000
    ) {
      return res.status(400).json({
        success: false,
        message: "Follow-up note must contain between 1 and 2000 characters.",
      });
    }

    const owned = await findOwnedRecord(
      id,
      req.doctor._id
    );

    if (!owned) {
      return res.status(404).json({
        success: false,
        message: "Enquiry not found or access denied.",
      });
    }

    owned.doc.followUpNotes.push({
      note: note.trim(),
      addedBy: req.user._id,
      addedByName: req.user.name,
      addedByRole: "doctor",
      createdAt: new Date(),
    });

    await owned.doc.save();

    const data =
      owned.model === "appointment"
        ? sanitizeAppointmentForDoctor(
            owned.doc.toObject()
          )
        : sanitizeContactForDoctor(
            owned.doc.toObject()
          );

    return res.status(201).json({
      success: true,
      message: "Follow-up note saved.",
      data,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/doctor-panel/profile
export const getDoctorProfile = async (req, res) => {
  return res.status(200).json({
    success: true,
    data: {
      user: {
        _id: req.user._id,
        name: req.user.name,
        email: req.user.email,
        role: req.user.role,
      },
      doctor: req.doctor,
    },
  });
};

// PATCH /api/doctor-panel/profile
export const updateDoctorProfile = async (
  req,
  res,
  next
) => {
  try {
    const allowedFields = [
      "name",
      "qualifications",
      "experience",
      "location",
      "bio",
    ];

    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        if (typeof req.body[field] !== "string") {
          return res.status(400).json({
            success: false,
            message: `${field} must be a valid text value.`,
          });
        }

        updates[field] = req.body[field].trim();
      }
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No profile information provided.",
      });
    }

    if (updates.name !== undefined && !updates.name) {
      return res.status(400).json({
        success: false,
        message: "Doctor name is required.",
      });
    }

    Object.assign(req.doctor, updates);

    await req.doctor.save();

    // Keep login account name synchronized.
    if (updates.name !== undefined) {
      req.user.name = updates.name;
      await req.user.save();
    }

    return res.status(200).json({
      success: true,
      message: "Profile updated successfully.",
      data: {
        user: {
          _id: req.user._id,
          name: req.user.name,
          email: req.user.email,
          role: req.user.role,
        },
        doctor: req.doctor,
      },
    });
  } catch (error) {
    next(error);
  }
};
