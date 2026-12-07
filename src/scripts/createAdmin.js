require("dotenv").config();
const connectDB = require("../config/db");
const User = require("../models/user.model");
const bcrypt = require("bcrypt");

const createAdmin = async () => {
  try {
    if (
      !process.env.ADMIN_NAME ||
      !process.env.ADMIN_EMAIL ||
      !process.env.ADMIN_PHONE ||
      !process.env.ADMIN_PASSWORD
    ) {
      throw new Error("Missing admin environment variables");
    }
    const name = process.env.ADMIN_NAME;
    const email = process.env.ADMIN_EMAIL.trim();
    const phone = process.env.ADMIN_PHONE;
    const password = process.env.ADMIN_PASSWORD;
    await connectDB();

    const existingUser = await User.findOne({
      $or: [{ email }, { phone }],
    });

    if (existingUser) {
      throw new Error("A user with this email or phone already exists");
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const admin = new User({
      name,
      email,
      phone,
      password: hashedPassword,
      role: "ADMIN",
    });
    await admin.save();
    console.log("Admin created successfully!");
    console.log({
      name: admin.name,
      email: admin.email,
      role: admin.role,
    });
  } catch (error) {
    console.error("Admin creation failed:", error.message);
    process.exitCode = 1;
  } finally {
    // Close the database connection
    const mongoose = require("mongoose");

    if (mongoose.connection.readyState !== 0) {
      await mongoose.connection.close();
    }
  }
};

createAdmin();
