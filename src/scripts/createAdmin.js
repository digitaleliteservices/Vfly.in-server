
import "dotenv/config";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";

import User from "../models/userModel.js";

const createAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    const email = "kv897824@gmail.com";

    const existingAdmin = await User.findOne({
      email
    });

    if (existingAdmin) {
      console.log("Admin account already exists.");
      return;
    }

    const hashedPassword = await bcrypt.hash(
      "Admin@123",
      12
    );

    await User.create({
      name: "VFLY Admin",
      email,
      phone: "7013911624",
      password: hashedPassword,
      role: "admin",
      isActive: true
    });

    console.log("First admin created successfully.");

  } catch (error) {
    console.error("Admin Creation Error:", error);

  } finally {
    await mongoose.disconnect();
  }
};

createAdmin();
