
import mongoose from "mongoose";
import ContactMessage from "../models/ContactMessage.js";
import Doctor from "../models/Doctor.js";

export const createContactMessage = async (req, res, next) => {
  try {
    const {
      name,
      email,
      phone = "",
      subject,
      message,
      doctorId = "",
      speciality = "",
      appointmentDate = "",
      appointmentTime = "",
    } = req.body || {};

    // Normalize input
    const cleanName = String(name || "").trim();
    const cleanEmail = String(email || "").trim().toLowerCase();
    const cleanPhone = String(phone || "").trim();
    const cleanSubject = String(subject || "").trim();
    const cleanMessage = String(message || "").trim();
    const cleanDoctorId = String(doctorId || "").trim();
    const cleanSpeciality = String(speciality || "").trim();
    const cleanAppointmentDate = String(appointmentDate || "").trim();
    const cleanAppointmentTime = String(appointmentTime || "").trim();

    // Required fields
    if (!cleanName || !cleanEmail || !cleanSubject || !cleanMessage) {
      return res.status(400).json({
        success: false,
        message: "Please fill in all required fields.",
      });
    }

    // Name validation
    if (cleanName.length < 2 || cleanName.length > 100) {
      return res.status(400).json({
        success: false,
        message: "Name must be between 2 and 100 characters.",
      });
    }

    // Email validation
    if (
      cleanEmail.length > 150 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)
    ) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email address.",
      });
    }

    // Phone validation (optional)
    if (
      cleanPhone.length > 20 ||
      (cleanPhone && !/^[+()\d\s.-]{7,20}$/.test(cleanPhone))
    ) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid phone number.",
      });
    }

    // Subject validation
    if (cleanSubject.length > 150) {
      return res.status(400).json({
        success: false,
        message: "Subject cannot exceed 150 characters.",
      });
    }

    // Message validation
    if (cleanMessage.length < 10 || cleanMessage.length > 3000) {
      return res.status(400).json({
        success: false,
        message: "Message must be between 10 and 3000 characters.",
      });
    }

    // Appointment date validation (optional)
    if (cleanAppointmentDate) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(cleanAppointmentDate)) {
        return res.status(400).json({
          success: false,
          message: "Please provide a valid appointment date.",
        });
      }

      const parsedDate = new Date(
        `${cleanAppointmentDate}T00:00:00.000Z`
      );

      if (
        Number.isNaN(parsedDate.getTime()) ||
        parsedDate.toISOString().slice(0, 10) !== cleanAppointmentDate
      ) {
        return res.status(400).json({
          success: false,
          message: "Please provide a valid appointment date.",
        });
      }

      const now = new Date();
      const today = [
        now.getFullYear(),
        String(now.getMonth() + 1).padStart(2, "0"),
        String(now.getDate()).padStart(2, "0"),
      ].join("-");

      if (cleanAppointmentDate < today) {
        return res.status(400).json({
          success: false,
          message: "Appointment date cannot be in the past.",
        });
      }
    }

    if (cleanAppointmentTime.length > 30) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid appointment time.",
      });
    }

    // A time cannot be supplied without a date.
    if (cleanAppointmentTime && !cleanAppointmentDate) {
      return res.status(400).json({
        success: false,
        message: "Please select an appointment date first.",
      });
    }

    // Doctor validation
    let linkedDoctor = null;

    if (cleanDoctorId) {
      if (!mongoose.Types.ObjectId.isValid(cleanDoctorId)) {
        return res.status(400).json({
          success: false,
          message: "Invalid doctor selected.",
        });
      }

      linkedDoctor = await Doctor.findOne({
        _id: cleanDoctorId,
        active: true,
      }).lean();

      if (!linkedDoctor) {
        return res.status(404).json({
          success: false,
          message: "Selected doctor is unavailable.",
        });
      }
    }

    // Idempotency key
    const idempotencyKey = String(
      req.headers["x-idempotency-key"] ||
        req.body?.idempotencyKey ||
        ""
    ).trim();

    if (idempotencyKey.length > 128) {
      return res.status(400).json({
        success: false,
        message: "Invalid submission key.",
      });
    }

    // Return existing enquiry for repeated requests
    if (idempotencyKey) {
      const existing = await ContactMessage.findOne({
        idempotencyKey,
      }).lean();

      if (existing) {
        return res.status(200).json({
          success: true,
          message: "Your enquiry has already been submitted.",
          data: {
            id: existing._id,
            name: existing.name,
            status: existing.status,
            createdAt: existing.createdAt,
          },
        });
      }
    }

    // Create enquiry
    const contact = await ContactMessage.create({
      patientId: req.user?._id || null,

      name: cleanName,
      email: cleanEmail,
      phone: cleanPhone,
      subject: cleanSubject,
      message: cleanMessage,

      speciality:
        linkedDoctor?.specialty ||
        linkedDoctor?.department?.name ||
        cleanSpeciality,

      doctorId: linkedDoctor?._id || null,
      doctorName: linkedDoctor?.name || "",

      appointmentDate: cleanAppointmentDate,
      appointmentTime: cleanAppointmentTime,

      status: "New",

      statusHistory: [
        {
          previousStatus: "",
          newStatus: "New",
          updatedBy: req.user?._id || null,
          updatedByName: cleanName,
          updatedByRole: req.user?.role || "guest",
          remarks: "Enquiry submitted",
          updatedAt: new Date(),
        },
      ],

      ...(idempotencyKey ? { idempotencyKey } : {}),
    });

    return res.status(201).json({
      success: true,
      message: "Your enquiry has been submitted successfully.",
      data: {
        id: contact._id,
        name: contact.name,
        status: contact.status,
        createdAt: contact.createdAt,
      },
    });
  } catch (error) {
    // Handle duplicate idempotency key
    if (error.code === 11000) {
      const idempotencyKey = String(
        req.headers["x-idempotency-key"] ||
          req.body?.idempotencyKey ||
          ""
      ).trim();

      if (idempotencyKey) {
        const existing = await ContactMessage.findOne({
          idempotencyKey,
        }).lean();

        if (existing) {
          return res.status(200).json({
            success: true,
            message: "Your enquiry has already been submitted.",
            data: {
              id: existing._id,
              name: existing.name,
              status: existing.status,
              createdAt: existing.createdAt,
            },
          });
        }
      }
    }

    console.error("Create Contact Message Error:", error);
    return next(error);
  }
};
