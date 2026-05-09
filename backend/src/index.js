import dotenv from "dotenv";
import express from "express";
import cors from "cors";
import advisoryRoutes from "./routes/advisoryRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import farmerRoutes from "./routes/farmerRoutes.js";

dotenv.config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Health Check
app.get("/api/health", (req, res) => {
  res
    .status(200)
    .json({ status: "OK", message: "Kebele SMS System is running" });
});

// Routes
app.use("/api/advisories", advisoryRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/farmers", farmerRoutes);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
