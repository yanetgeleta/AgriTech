import express from "express";
import {
  registerFarmer,
  getFarmers,
  toggleFarmerStatus,
} from "../controllers/farmerController.js";
import { verifyToken } from "../middleware/authMiddleware.js";

const router = express.Router();

// 1. PUBLIC ROUTE: No login required.
// Used by the public website where farmers sign themselves up online.
router.post("/register", registerFarmer);

// 2. PROTECTED ROUTE: Login required.
// Used by the Kebele Worker to manually type in a farmer's details.
router.post("/manual-register", verifyToken, registerFarmer);

// 3. PROTECTED ROUTE: Login required.
// Used by the Dashboard to populate the table of registered farmers.
router.get("/", verifyToken, getFarmers);

// 4. PROTECTED ROUTE: Login required.
// Used to click "Deactivate" next to a farmer's name in the dashboard.
router.patch("/:id/status", verifyToken, toggleFarmerStatus);

export default router;
