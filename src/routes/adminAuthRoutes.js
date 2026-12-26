
import express from "express";

import {
  adminRegister,
  adminLogin,
  adminForgotPassword,
  adminResetPassword
} from "../controllers/adminAuthController.js";

import { protect } from "../middleware/authMiddleware.js";
import { authorizeRoles } from "../middleware/roleMiddleware.js";

const router = express.Router();

// Admin registration: existing admin only
router.post(
  "/register",
  protect,
  authorizeRoles("admin"),
  adminRegister
);

// Admin login
router.post("/login", adminLogin);

// Admin forgot password
router.post("/forgot-password", adminForgotPassword);

// Admin reset password
router.post("/reset-password/:token", adminResetPassword);

export default router;
