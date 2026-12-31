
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

// Allowed frontend origins from Render environment variables.
const configuredOrigins = (
  process.env.CLIENT_ORIGIN || ""
)
  .split(",")
  .map((origin) => origin.trim().replace(/\/$/, ""))
  .filter(Boolean);

// CORS configuration.
const corsOptions = {
  origin: (origin, callback) => {
    // Allow requests without an Origin header (curl/server requests).
    if (!origin) {
      return callback(null, true);
    }

    const normalizedOrigin = origin.replace(/\/$/, "");

    // Allow configured frontend domains.
    if (configuredOrigins.includes(normalizedOrigin)) {
      return callback(null, true);
    }

    // Allow local development.
    if (
      /^http:\/\/localhost(:\d+)?$/i.test(normalizedOrigin) ||
      /^http:\/\/127\.0\.0\.1(:\d+)?$/i.test(normalizedOrigin)
    ) {
      return callback(null, true);
    }

    // Allow Vercel production and preview deployments.
    if (
      /^https:\/\/[a-z0-9-]+\.vercel\.app$/i.test(normalizedOrigin)
    ) {
      return callback(null, true);
    }

    console.warn("CORS blocked origin:", normalizedOrigin);

    return callback(
      new Error("Origin not allowed by CORS")
    );
  },

  methods: [
    "GET",
    "POST",
    "PUT",
    "PATCH",
    "DELETE",
    "OPTIONS",
  ],

  allowedHeaders: [
    "Content-Type",
    "Authorization",
    "Accept",
    "Origin",
    "X-Requested-With",
  ],

  optionsSuccessStatus: 204,
};

// CORS must run before routes and other middleware.
app.use(cors(corsOptions));

// Handle browser preflight requests.
app.options(/.*/, cors(corsOptions));

app.use(
  helmet({
    crossOriginResourcePolicy: {
      policy: "cross-origin",
    },
  })
);

app.use(express.json({ limit: "2mb" }));

app.use(
  "/uploads",
  express.static(path.resolve(process.cwd(), "uploads"))
);

// Health check.
app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    message: "Bundelkhand Hospital Backend Running",
  });
});

// Existing APIs.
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

// Additional APIs.
app.use("/api/doctors", doctorRoutes);
app.use("/api/departments", departmentRoutes);
app.use("/api/hero-banners", heroBannerRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/doctor-panel", doctorPanelRoutes);
app.use("/api/site-settings", siteSettingsRoutes);
app.use("/api/care-team-page", careTeamPageRoutes);
app.use("/api/translate", translationRoutes);

// Error handlers.
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await connectDB();

    app.listen(PORT, () => {
      console.log(
        `Bundelkhand Hospital Backend Running on Port ${PORT}`
      );
      console.log("Allowed frontend origins:", configuredOrigins);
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
