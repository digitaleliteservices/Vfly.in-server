
import crypto from "crypto";
import bcrypt from "bcryptjs";

import User from "../models/userModel.js";
import generateToken from "../utils/generateToken.js";
import sendEmail from "../services/emailService.js";


// ==========================================
// ADMIN REGISTRATION
// ==========================================

export const adminRegister = async (req, res) => {
  try {
    const { name, email, phone, password } = req.body;

    if (!name || !email || !phone || !password) {
      return res.status(400).json({
        success: false,
        message: "All fields are required."
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must contain at least 8 characters."
      });
    }

    const existingUser = await User.findOne({
      email: email.toLowerCase().trim()
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists."
      });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const admin = await User.create({
      name,
      email: email.toLowerCase().trim(),
      phone,
      password: hashedPassword,
      role: "admin"
    });

    return res.status(201).json({
      success: true,
      message: "Admin registered successfully.",
      admin: {
        id: admin._id,
        name: admin.name,
        email: admin.email,
        phone: admin.phone,
        role: admin.role
      }
    });

  } catch (error) {
    console.error("Admin Registration Error:", error);

    return res.status(500).json({
      success: false,
      message: "Admin registration failed."
    });
  }
};


// ==========================================
// ADMIN LOGIN
// ==========================================

export const adminLogin = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required."
      });
    }

    const admin = await User.findOne({
      email: email.toLowerCase().trim(),
      role: "admin"
    }).select("+password");

    if (!admin) {
      return res.status(401).json({
        success: false,
        message: "Invalid admin email or password."
      });
    }

    if (!admin.isActive) {
      return res.status(403).json({
        success: false,
        message: "Your admin account has been deactivated."
      });
    }

    const isPasswordCorrect = await bcrypt.compare(
      password,
      admin.password
    );

    if (!isPasswordCorrect) {
      return res.status(401).json({
        success: false,
        message: "Invalid admin email or password."
      });
    }

    const token = generateToken(admin._id, res);

    return res.status(200).json({
      success: true,
      message: "Admin login successful.",
      token,
      admin: {
        id: admin._id,
        name: admin.name,
        email: admin.email,
        phone: admin.phone,
        role: admin.role
      }
    });

  } catch (error) {
    console.error("Admin Login Error:", error);

    return res.status(500).json({
      success: false,
      message: "Admin login failed."
    });
  }
};


// ==========================================
// ADMIN FORGOT PASSWORD
// ==========================================

export const adminForgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        success: false,
        message: "Please provide your email address."
      });
    }

    const admin = await User.findOne({
      email: email.toLowerCase().trim(),
      role: "admin"
    });

    const responseMessage =
      "If an admin account exists with this email, a reset link will be sent.";

    if (!admin) {
      return res.status(200).json({
        success: true,
        message: responseMessage
      });
    }

    const resetToken = crypto.randomBytes(32).toString("hex");

    const hashedToken = crypto
      .createHash("sha256")
      .update(resetToken)
      .digest("hex");

    admin.resetPasswordToken = hashedToken;
    admin.resetPasswordExpires = Date.now() + 15 * 60 * 1000;

    await admin.save({ validateBeforeSave: false });

    const resetUrl =
      `${process.env.ADMIN_FRONTEND_URL || process.env.FRONTEND_URL}/admin/reset-password/${resetToken}`;

    try {
      await sendEmail({
        to: admin.email,
        subject: "VFLY.IN Admin - Password Reset",
        html: `
          <div style="font-family: Arial, sans-serif; padding: 20px;">
            <h2>Admin Password Reset</h2>
            <p>Hello ${admin.name},</p>
            <p>We received a request to reset your VFLY.IN admin password.</p>
            <a href="${resetUrl}"
               style="display:inline-block;padding:12px 24px;
               background:#0f766e;color:white;text-decoration:none;
               border-radius:6px;">
              Reset Admin Password
            </a>
            <p>This link expires in 15 minutes.</p>
            <p>If you did not request this, please ignore this email.</p>
            <p>VFLY.IN Team</p>
          </div>
        `
      });

    } catch (emailError) {
      admin.resetPasswordToken = undefined;
      admin.resetPasswordExpires = undefined;

      await admin.save({ validateBeforeSave: false });

      console.error("Admin Reset Email Error:", emailError);

      return res.status(500).json({
        success: false,
        message: "Unable to send reset email. Please try again later."
      });
    }

    return res.status(200).json({
      success: true,
      message: responseMessage
    });

  } catch (error) {
    console.error("Admin Forgot Password Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to process password reset request."
    });
  }
};


// ==========================================
// ADMIN RESET PASSWORD
// ==========================================

export const adminResetPassword = async (req, res) => {
  try {
    const { token } = req.params;
    const { password, confirmPassword } = req.body;

    if (!password || !confirmPassword) {
      return res.status(400).json({
        success: false,
        message: "Password and confirm password are required."
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must contain at least 8 characters."
      });
    }

    if (password !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: "Passwords do not match."
      });
    }

    const hashedToken = crypto
      .createHash("sha256")
      .update(token)
      .digest("hex");

    const admin = await User.findOne({
      role: "admin",
      resetPasswordToken: hashedToken,
      resetPasswordExpires: { $gt: Date.now() }
    }).select("+resetPasswordToken +resetPasswordExpires +password");

    if (!admin) {
      return res.status(400).json({
        success: false,
        message: "Invalid or expired password reset token."
      });
    }

    admin.password = await bcrypt.hash(password, 12);

    admin.resetPasswordToken = undefined;
    admin.resetPasswordExpires = undefined;

    await admin.save();

    return res.status(200).json({
      success: true,
      message: "Admin password reset successfully. Please login again."
    });

  } catch (error) {
    console.error("Admin Reset Password Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to reset admin password."
    });
  }
};
