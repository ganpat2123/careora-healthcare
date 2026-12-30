import "dotenv/config";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import connectDB from "../config/db.js";
import User from "../models/User.js";

const required = ["ADMIN_NAME", "ADMIN_EMAIL", "ADMIN_PHONE", "ADMIN_PASSWORD"];
const missing = required.filter((key) => !process.env[key]?.trim());

if (missing.length) {
  console.error(`Missing environment values: ${missing.join(", ")}`);
  process.exit(1);
}

if (process.env.ADMIN_PASSWORD.length < 12) {
  console.error("ADMIN_PASSWORD must be at least 12 characters long.");
  process.exit(1);
}

try {
  await connectDB();
  const email = process.env.ADMIN_EMAIL.trim().toLowerCase();
  const existing = await User.findOne({ email });

  if (existing) {
    console.error("An account with this email already exists. No changes made.");
    process.exitCode = 1;
  } else {
    const phoneNumber = process.env.ADMIN_PHONE.replace(/\D/g, "");
    if (!/^[6-9]\d{9}$/.test(phoneNumber)) {
      throw new Error("ADMIN_PHONE must be a valid 10-digit Indian mobile number.");
    }

    const password = await bcrypt.hash(process.env.ADMIN_PASSWORD, 12);
    await User.create({
      name: process.env.ADMIN_NAME.trim(),
      email,
      phoneNumber,
      password,
      role: "admin",
      isActive: true,
    });
    console.log(`Admin account created for ${email}. Keep the credentials private.`);
  }
} catch (error) {
  console.error("Admin setup failed:", error.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect().catch(() => {});
}
