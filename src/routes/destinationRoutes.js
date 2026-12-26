
import express from "express";

import {
  createDestination,
  getAllDestinations,
  getDestinationBySlug,
  updateDestination,
  deleteDestination
} from "../controllers/destinationController.js";

import { protect } from "../middleware/authMiddleware.js";
import { authorizeRoles } from "../middleware/roleMiddleware.js";

const router = express.Router();

// Public routes
router.get("/", getAllDestinations);
router.get("/:slug", getDestinationBySlug);

// Admin-only routes
router.post(
  "/",
  protect,
  authorizeRoles("admin"),
  createDestination
);

router.put(
  "/:id",
  protect,
  authorizeRoles("admin"),
  updateDestination
);

router.delete(
  "/:id",
  protect,
  authorizeRoles("admin"),
  deleteDestination
);

export default router;
