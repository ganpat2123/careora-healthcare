
import "dotenv/config";
import path from "path";
import express from "express";
import cors from "cors";
import helmet from "helmet";

import connectDB from "./config/db.js";

import homeRoutes from "./routes/homeRoutes.js";
import aboutRoutes from "./routes/aboutRoutes.js";
import serviceRoutes from "./routes/serviceRoutes.js";
import doctorRoutes from "./routes/doctorRoutes.js";
import departmentRoutes from "./routes/departmentRoutes.js";
import appointmentRoutes from "./routes/appointmentRoutes.js";
import specialityRoutes from "./routes/specialityRoutes.js";
import healthNoteRoutes from "./routes/healthNoteRoutes.js";
import patientStoryRoutes from "./routes/patientStoryRoutes.js";
import faqRoutes from "./routes/faqRoutes.js";
import contactRoutes from "./routes/contactRoutes.js";
import clinicianPageRoutes from "./routes/clinicianPageRoutes.js";
import howItWorksRoutes from "./routes/howItWorksRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import heroBannerRoutes from "./routes/heroBannerRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import doctorPanelRoutes from "./routes/doctorPanelRoutes.js";
import siteSettingsRoutes from "./routes/siteSettingsRoutes.js";
import careTeamPageRoutes from "./routes/careTeamPageRoutes.js";
import translationRoutes from "./routes/translationRoutes.js";
import {
  notFound,
  errorHandler,
} from "./middleware/errorMiddleware.js";

const app = express();

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" },
  })
);

app.use(
  cors({
    origin: (process.env.CLIENT_ORIGIN || "http://localhost:5173")
      .split(",")
      .map((origin) => origin.trim()),
  })
);

app.use(express.json({ limit: "2mb" }));
app.use("/uploads", express.static(path.resolve(process.cwd(), "uploads")));

app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    message: "Bundelkhand Hospital Backend Running",
  });
});

// Existing APIs
app.use("/api/home", homeRoutes);
app.use("/api/about", aboutRoutes);
app.use("/api/services", serviceRoutes);
app.use("/api/specialities", specialityRoutes);
app.use("/api/appointments", appointmentRoutes);
app.use("/api/health-notes", healthNoteRoutes);
app.use("/api/patient-stories", patientStoryRoutes);
app.use("/api/faqs", faqRoutes);
app.use("/api/contact", contactRoutes);
app.use("/api/clinician-page", clinicianPageRoutes);
app.use("/api/how-it-works", howItWorksRoutes);
app.use("/api/auth", authRoutes);

// New APIs
app.use("/api/doctors", doctorRoutes);
app.use("/api/departments", departmentRoutes);
app.use("/api/hero-banners", heroBannerRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/doctor-panel", doctorPanelRoutes);
app.use("/api/site-settings", siteSettingsRoutes);
app.use("/api/care-team-page", careTeamPageRoutes);
app.use("/api/translate", translationRoutes);

app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await connectDB();

    app.listen(PORT, () => {
      console.log(`Bundelkhand Hospital Backend Running on Port ${PORT}`);
    });
  } catch (error) {
    console.error("Backend startup failed:", error.message);
    process.exit(1);
  }
};

if (process.env.NODE_ENV !== "test") {
  startServer();
}

export default app;
