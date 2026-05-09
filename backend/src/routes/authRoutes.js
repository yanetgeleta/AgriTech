import express from "express";
import { login, createKebeleWorker } from "../controllers/authController.js";
import { verifyToken, isSuperAdmin } from "../middleware/authMiddleware.js";
import "dotenv/config";

const router = express.Router();

// Route: POST /api/auth/login
// Anyone can hit this route to log in
router.post("/login", login);

// Route: POST /api/auth/create-worker
// Security: Must be logged in (verifyToken) AND must be a Super Admin (isSuperAdmin)
router.post("/create-worker", verifyToken, isSuperAdmin, createKebeleWorker);

export default router;
