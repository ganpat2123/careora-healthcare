
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import Doctor from "../models/Doctor.js";

export const protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Please login to continue.",
      });
    }

    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Validate JWT payload
    if (!decoded?.userId) {
      return res.status(401).json({
        success: false,
        message: "Invalid or expired login session.",
      });
    }

    const user = await User.findById(decoded.userId).select("-password");

    if (!user || !user.isActive) {
      return res.status(401).json({
        success: false,
        message: "Your account is unavailable.",
      });
    }

    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired login session.",
    });
  }
};

export const optionalProtect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      req.user = null;
      return next();
    }

    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Validate JWT payload
    if (!decoded?.userId) {
      req.user = null;
      return next();
    }

    const user = await User.findById(decoded.userId).select("-password");

    req.user = user && user.isActive ? user : null;
    next();
  } catch (error) {
    req.user = null;
    next();
  }
};

export const authorizeRoles = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: "You do not have permission to access this resource.",
      });
    }

    next();
  };
};

export const requireLinkedDoctor = async (req, res, next) => {
  try {
    if (!req.user || req.user.role !== "doctor") {
      return res.status(403).json({
        success: false,
        message: "Doctor access required.",
      });
    }

    if (!req.user.doctorId) {
      return res.status(403).json({
        success: false,
        message:
          "Your doctor account is not yet linked to a clinician profile. Please contact an administrator.",
      });
    }

    const doctor = await Doctor.findOne({
      _id: req.user.doctorId,
      active: true,
    });

    if (!doctor) {
      return res.status(403).json({
        success: false,
        message:
          "Linked clinician profile is unavailable or inactive. Please contact an administrator.",
      });
    }

    req.doctor = doctor;
    next();
  } catch (error) {
    next(error);
  }
};
