
import mongoose from "mongoose";
import Doctor from "../models/Doctor.js";
import "../models/Department.js";

export const getDoctors = async (req, res, next) => {
  try {
    const { search = "", department = "" } = req.query;

    let doctors = await Doctor.find({
      active: true,
    })
      .populate("department", "name")
      .sort({ careTeamOrder: 1, createdAt: -1 })
      .lean();

    if (search.trim()) {
      const keyword = search.trim().toLowerCase();

      doctors = doctors.filter((doctor) => {
        const departmentName = doctor.department?.name || "";

        const searchable = [
          doctor.name,
          doctor.nameHi,
          doctor.specialty,
          doctor.specialtyHi,
          doctor.qualifications,
          doctor.qualificationsHi,
          doctor.bio,
          doctor.bioHi,
          departmentName,
          doctor.location,
          doctor.locationHi,
        ];

        return searchable.some((value) =>
          String(value || "").toLowerCase().includes(keyword)
        );
      });
    }

    if (department.trim()) {
      doctors = doctors.filter((doctor) => {
        const departmentName = doctor.department?.name || "";
        const departmentId = doctor.department?._id?.toString() || "";

        return (
          departmentName.toLowerCase() === department.toLowerCase() ||
          departmentId === department
        );
      });
    }

    return res.status(200).json({
      success: true,
      message: "Doctors fetched successfully",
      count: doctors.length,
      data: doctors,
    });
  } catch (error) {
    next(error);
  }
};

export const getDoctor = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid doctor ID",
      });
    }

    const doctor = await Doctor.findOne({
      _id: id,
      active: true,
    })
      .populate("department", "name")
      .lean();

    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: "Doctor not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Doctor fetched successfully",
      data: doctor,
    });
  } catch (error) {
    next(error);
  }
};
