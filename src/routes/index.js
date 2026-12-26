
import express from "express";

import authRoutes from "./authRoutes.js";
import adminAuthRoutes from "./adminAuthRoutes.js";
import destinationRoutes from "./destinationRoutes.js";

// Future routes
// import categoryRoutes from "./categoryRoutes.js";
// import packageRoutes from "./packageRoutes.js";
// import bookingRoutes from "./bookingRoutes.js";

const router = express.Router();

// Authentication
router.use("/auth", authRoutes);
router.use("/admin/auth", adminAuthRoutes);
// Destinations
router.use("/destinations", destinationRoutes);

// Future modules
// router.use("/categories", categoryRoutes);
// router.use("/packages", packageRoutes);
// router.use("/bookings", bookingRoutes);

export default router;
