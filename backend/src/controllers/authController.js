import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { query } from "../config/db.js";
import "dotenv/config";

// --- LOG IN FUNCTION ---
export const login = async (req, res) => {
  try {
    const { username, password } = req.body;

    // 1. Find the user in the database
    const userResult = await query("SELECT * FROM users WHERE username = $1", [
      username,
    ]);
    if (userResult.rows.length === 0) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid username or password" });
    }

    const user = userResult.rows[0];

    // 2. Check if the password is correct
    const validPassword = await bcrypt.compare(password, user.password_hash);
    if (!validPassword) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid username or password" });
    }

    // 3. Create the secure digital badge (JWT)
    const token = jwt.sign(
      {
        id: user.id,
        username: user.username,
        role: user.role,
        kebele: user.kebele_name,
      },
      process.env.JWT_SECRET,
      { expiresIn: "8h" }, // Token expires in 8 hours
    );

    // 4. Send the badge and user info back to the frontend
    res.status(200).json({
      success: true,
      token: token,
      user: {
        id: user.id,
        fullName: user.full_name,
        role: user.role,
        kebele: user.kebele_name,
      },
    });
  } catch (error) {
    console.error("Login Error:", error);
    res
      .status(500)
      .json({ success: false, message: "Server error during login" });
  }
};

// --- CREATE WORKER FUNCTION (Super Admin Only) ---
export const createKebeleWorker = async (req, res) => {
  try {
    const { fullName, username, password, kebeleName } = req.body;

    // 1. Check if username is already taken
    const checkUser = await query("SELECT id FROM users WHERE username = $1", [
      username,
    ]);
    if (checkUser.rows.length > 0) {
      return res
        .status(400)
        .json({ success: false, message: "Username already exists" });
    }

    // 2. Encrypt (Hash) the password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // 3. Save the new worker to the database
    const sqlQuery = `
      INSERT INTO users (full_name, username, password_hash, role, kebele_name) 
      VALUES ($1, $2, $3, 'KEBELE_WORKER', $4) RETURNING id, full_name, username, kebele_name;
    `;
    const newWorker = await query(sqlQuery, [
      fullName,
      username,
      hashedPassword,
      kebeleName,
    ]);

    res.status(201).json({
      success: true,
      message: "Kebele Worker created successfully",
      data: newWorker.rows[0],
    });
  } catch (error) {
    console.error("Create Worker Error:", error);
    res
      .status(500)
      .json({ success: false, message: "Server error creating worker" });
  }
};
