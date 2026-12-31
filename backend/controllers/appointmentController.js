
import mongoose from "mongoose";
import Appointment from "../models/Appointment.js";
import Doctor from "../models/Doctor.js";

// --------------------------------------------------
// CREATE APPOINTMENT
// --------------------------------------------------

export const createAppointment = async (req, res) => {
  let reservedDoctorId = null;
  let reservedDate = "";
  let reservedTime = "";

  try {
    const {
      patientName,
      email,
      phone,
      doctorId,
      appointmentDate,
      appointmentTime,
      reason = "",
      idempotencyKey: bodyIdempotencyKey = "",
    } = req.body || {};

    const cleanName = String(patientName || "").trim();
    const cleanEmail = String(email || "").trim().toLowerCase();
    const cleanPhone = String(phone || "").trim();
    const cleanDoctorId = String(doctorId || "").trim();
    const cleanDate = String(appointmentDate || "").trim();
    const cleanTime = String(appointmentTime || "").trim();
    const cleanReason = String(reason || "").trim();

    // Required fields
    if (
      !cleanName ||
      !cleanEmail ||
      !cleanPhone ||
      !cleanDoctorId ||
      !cleanDate ||
      !cleanTime
    ) {
      return res.status(400).json({
        success: false,
        message: "Please fill all required fields.",
      });
    }

    // Name validation
    if (cleanName.length < 2 || cleanName.length > 100) {
      return res.status(400).json({
        success: false,
        message: "Name must be between 2 and 100 characters.",
      });
    }

    // Doctor ID validation
    if (!mongoose.Types.ObjectId.isValid(cleanDoctorId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid doctor selected.",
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

    // Phone validation
    if (
      cleanPhone.length > 20 ||
      !/^[0-9+\-\s()]{7,20}$/.test(cleanPhone)
    ) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid phone number.",
      });
    }

    // Date validation
    if (!/^\d{4}-\d{2}-\d{2}$/.test(cleanDate)) {
      return res.status(400).json({
        success: false,
        message: "Please select a valid appointment date.",
      });
    }

    const selectedDate = new Date(`${cleanDate}T00:00:00.000Z`);

    if (
      Number.isNaN(selectedDate.getTime()) ||
      selectedDate.toISOString().slice(0, 10) !== cleanDate
    ) {
      return res.status(400).json({
        success: false,
        message: "Please select a valid appointment date.",
      });
    }

    const today = new Date();

    const todayString = [
      today.getFullYear(),
      String(today.getMonth() + 1).padStart(2, "0"),
      String(today.getDate()).padStart(2, "0"),
    ].join("-");

    if (cleanDate < todayString) {
      return res.status(400).json({
        success: false,
        message: "Appointment date cannot be in the past.",
      });
    }

    if (cleanTime.length > 30 || cleanReason.length > 2000) {
      return res.status(400).json({
        success: false,
        message: "Invalid appointment details.",
      });
    }

    // Idempotency key
    const idempotencyKey = String(
      req.headers["x-idempotency-key"] ||
        bodyIdempotencyKey ||
        ""
    ).trim();

    if (idempotencyKey.length > 128) {
      return res.status(400).json({
        success: false,
        message: "Invalid submission key.",
      });
    }

    // Prevent duplicate submission
    if (idempotencyKey) {
      const existing = await Appointment.findOne({
        idempotencyKey,
      }).lean();

      if (existing) {
        return res.status(200).json({
          success: true,
          message: "Your appointment request has already been submitted.",
          data: existing,
        });
      }
    }

    // Find doctor
    // Department populate intentionally removed.
    const doctor = await Doctor.findOne({
      _id: cleanDoctorId,
      active: true,
    }).lean();

    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: "Selected doctor is unavailable.",
      });
    }

    // Verify available slot
    const hasAvailableSlot = (doctor.availableSlots || []).some(
      (slot) =>
        String(slot.date || "").slice(0, 10) === cleanDate &&
        String(slot.time || "").trim() === cleanTime
    );

    if (!hasAvailableSlot) {
      return res.status(400).json({
        success: false,
        message:
          "This doctor has no available slot for the selected date and time.",
      });
    }

    // Check existing booking
    const existingBooking = await Appointment.findOne({
      $or: [
        { assignedDoctorId: doctor._id },
        { doctorId: String(doctor._id) },
      ],
      appointmentDate: cleanDate,
      appointmentTime: cleanTime,
      status: { $ne: "Cancelled" },
    }).lean();

    if (existingBooking) {
      return res.status(409).json({
        success: false,
        message:
          "This appointment slot has already been booked. Please select another slot.",
      });
    }

    // Atomic slot reservation
    const reservation = await Doctor.updateOne(
      {
        _id: doctor._id,
        active: true,
        availableSlots: {
          $elemMatch: {
            date: cleanDate,
            time: cleanTime,
          },
        },
      },
      {
        $pull: {
          availableSlots: {
            date: cleanDate,
            time: cleanTime,
          },
        },
      }
    );

    if (reservation.modifiedCount !== 1) {
      if (idempotencyKey) {
        const existing = await Appointment.findOne({
          idempotencyKey,
        }).lean();

        if (existing) {
          return res.status(200).json({
            success: true,
            message: "Your appointment request has already been submitted.",
            data: existing,
          });
        }
      }

      return res.status(409).json({
        success: false,
        message:
          "This appointment slot is no longer available. Please choose another time.",
      });
    }

    reservedDoctorId = doctor._id;
    reservedDate = cleanDate;
    reservedTime = cleanTime;

    // Create appointment
    const appointment = await Appointment.create({
      patientId: req.user?._id || null,

      patientName: cleanName,
      email: cleanEmail,
      phone: cleanPhone,

      // Use doctor's specialty directly
      speciality: doctor.specialty || "General Medicine",

      doctorId: String(doctor._id),
      doctorName: doctor.name,

      assignedDoctorId: doctor._id,
      assignedDoctorName: doctor.name,

      appointmentDate: cleanDate,
      appointmentTime: cleanTime,
      reason: cleanReason,

      source: "appointment",
      status: "New",

      statusHistory: [
        {
          previousStatus: "",
          newStatus: "New",
          updatedBy: req.user?._id || null,
          updatedByName: cleanName,
          updatedByRole: req.user?.role || "guest",
          remarks: "Appointment request submitted",
          updatedAt: new Date(),
        },
      ],

      ...(idempotencyKey ? { idempotencyKey } : {}),
    });

    // Appointment successfully created
    reservedDoctorId = null;
    reservedDate = "";
    reservedTime = "";

    return res.status(201).json({
      success: true,
      message: "Your appointment request has been submitted successfully.",
      data: appointment,
    });
  } catch (error) {
    // Restore slot if appointment creation failed
    if (reservedDoctorId && reservedDate && reservedTime) {
      try {
        await Doctor.updateOne(
          { _id: reservedDoctorId },
          {
            $addToSet: {
              availableSlots: {
                date: reservedDate,
                time: reservedTime,
              },
            },
          }
        );
      } catch (restoreError) {
        console.error("APPOINTMENT SLOT RESTORATION ERROR:", restoreError);
      }
    }

    // Duplicate key handling
    if (error.code === 11000) {
      const idempotencyKey = String(
        req.headers["x-idempotency-key"] ||
          req.body?.idempotencyKey ||
          ""
      ).trim();

      if (idempotencyKey) {
        try {
          const existing = await Appointment.findOne({
            idempotencyKey,
          }).lean();

          if (existing) {
            return res.status(200).json({
              success: true,
              message: "Your appointment request has already been submitted.",
              data: existing,
            });
          }
        } catch (lookupError) {
          console.error("DUPLICATE LOOKUP ERROR:", lookupError);
        }
      }
    }

    // Detailed error logging
    console.error("\n========== APPOINTMENT ERROR ==========");
    console.error("Error name:", error.name);
    console.error("Error message:", error.message);
    console.error("Error code:", error.code);
    console.error("Validation errors:", error.errors);
    console.error("Error stack:", error.stack);
    console.error("=======================================\n");

    return res.status(500).json({
      success: false,
      message: "Unable to submit appointment.",
      ...(process.env.NODE_ENV !== "production"
        ? {
            error: error.message,
            errorName: error.name,
            errorCode: error.code || null,
          }
        : {}),
    });
  }
};

// --------------------------------------------------
// GET APPOINTMENTS
// --------------------------------------------------

export const getAppointments = async (req, res) => {
  try {
    let filter = {};

    if (req.user?.role === "doctor") {
      if (!req.user.doctorId) {
        return res.status(200).json({
          success: true,
          count: 0,
          data: [],
        });
      }

      filter = {
        $or: [
          { assignedDoctorId: req.user.doctorId },
          { doctorId: String(req.user.doctorId) },
        ],
      };
    } else if (req.user?.role === "patient") {
      filter = {
        $or: [
          { patientId: req.user._id },
          { email: req.user.email },
        ],
      };
    }

    const appointments = await Appointment.find(filter).sort({
      createdAt: -1,
    });

    return res.status(200).json({
      success: true,
      count: appointments.length,
      data: appointments,
    });
  } catch (error) {
    console.error("========== FETCH APPOINTMENTS ERROR ==========");
    console.error(error);
    console.error("===============================================");

    return res.status(500).json({
      success: false,
      message: "Unable to fetch appointments.",
    });
  }
};

// --------------------------------------------------
// CANCEL APPOINTMENT
// --------------------------------------------------

export const cancelAppointment = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid appointment ID.",
      });
    }

    const user = req.user;

    if (!user || !["admin", "doctor", "patient"].includes(user.role)) {
      return res.status(403).json({
        success: false,
        message: "You are not allowed to cancel appointments.",
      });
    }

    let ownershipFilter = {};

    if (user.role === "patient") {
      ownershipFilter = {
        $or: [
          { patientId: user._id },
          { email: user.email },
        ],
      };
    }

    if (user.role === "doctor") {
      if (!user.doctorId) {
        return res.status(403).json({
          success: false,
          message: "Your account is not linked to a doctor profile.",
        });
      }

      ownershipFilter = {
        $or: [
          { assignedDoctorId: user.doctorId },
          { doctorId: String(user.doctorId) },
        ],
      };
    }

    const appointment = await Appointment.findOne({
      _id: id,
      ...ownershipFilter,
    });

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: "Appointment not found or access denied.",
      });
    }

    if (appointment.status === "Cancelled") {
      return res.status(400).json({
        success: false,
        message: "This appointment is already cancelled.",
      });
    }

    const previousStatus = appointment.status || "New";

    const updatedAppointment = await Appointment.findOneAndUpdate(
      {
        _id: appointment._id,
        status: { $ne: "Cancelled" },
      },
      {
        $set: {
          status: "Cancelled",
        },
        $push: {
          statusHistory: {
            previousStatus,
            newStatus: "Cancelled",
            updatedBy: user._id,
            updatedByName: user.name || "",
            updatedByRole: user.role,
            remarks: "Appointment cancelled",
            updatedAt: new Date(),
          },
        },
      },
      {
        returnDocument: "after",
        runValidators: true,
      }
    );

    if (!updatedAppointment) {
      return res.status(400).json({
        success: false,
        message: "This appointment has already been cancelled.",
      });
    }

    // Restore doctor's slot
    const doctorId =
      updatedAppointment.assignedDoctorId ||
      updatedAppointment.doctorId;

    if (doctorId) {
      const doctorObjectId = mongoose.Types.ObjectId.isValid(
        String(doctorId)
      )
        ? new mongoose.Types.ObjectId(String(doctorId))
        : null;

      if (doctorObjectId) {
        await Doctor.updateOne(
          { _id: doctorObjectId },
          {
            $addToSet: {
              availableSlots: {
                date: updatedAppointment.appointmentDate,
                time: updatedAppointment.appointmentTime,
              },
            },
          }
        );
      }
    }

    return res.status(200).json({
      success: true,
      message:
        "Appointment cancelled successfully. The time slot is available again.",
      data: updatedAppointment,
    });
  } catch (error) {
    console.error("========== CANCEL APPOINTMENT ERROR ==========");
    console.error(error);
    console.error("===============================================");

    next(error);
  }
};
