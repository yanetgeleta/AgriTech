import express from "express";
import { createAdvisory } from "../controllers/advisoryController.js";

const router = express.Router();

// POST /api/advisories/
router.post("/", createAdvisory);

export default router;
