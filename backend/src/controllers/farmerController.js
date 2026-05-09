import { query } from "../config/db.js";

// --- REGISTER A NEW FARMER ---
// Can be used by the public website OR by a logged-in Kebele Worker
export const registerFarmer = async (req, res) => {
  try {
    const { fullName, phoneNumber, language, kebele } = req.body;

    // 1. Check if the phone number is already in the system
    const checkPhone = await query(
      "SELECT id FROM farmers WHERE phone_number = $1",
      [phoneNumber],
    );
    if (checkPhone.rows.length > 0) {
      return res
        .status(400)
        .json({
          success: false,
          message: "Phone number is already registered",
        });
    }

    // 2. Insert the new farmer into the database
    const sqlQuery = `
      INSERT INTO farmers (full_name, phone_number, language, kebele, is_active) 
      VALUES ($1, $2, $3, $4, TRUE) 
      RETURNING id, full_name, phone_number, kebele;
    `;
    const newFarmer = await query(sqlQuery, [
      fullName,
      phoneNumber,
      language,
      kebele,
    ]);

    res.status(201).json({
      success: true,
      message: "Farmer registered successfully",
      data: newFarmer.rows[0],
    });
  } catch (error) {
    console.error("Error registering farmer:", error);
    res
      .status(500)
      .json({ success: false, message: "Server error registering farmer" });
  }
};

// --- GET ALL FARMERS ---
// Used by the Kebele Worker Dashboard to see their audience
export const getFarmers = async (req, res) => {
  try {
    // req.user comes from our JWT security badge!
    const userRole = req.user.role;
    const userKebele = req.user.kebele;

    let sqlQuery = "SELECT * FROM farmers ORDER BY created_at DESC";
    let values = [];

    // If the logged-in user is a Kebele Worker, ONLY show them farmers in their Kebele
    if (userRole === "KEBELE_WORKER") {
      sqlQuery =
        "SELECT * FROM farmers WHERE kebele = $1 ORDER BY created_at DESC";
      values = [userKebele];
    }

    const result = await query(sqlQuery, values);

    res.status(200).json({
      success: true,
      count: result.rows.length,
      data: result.rows,
    });
  } catch (error) {
    console.error("Error fetching farmers:", error);
    res
      .status(500)
      .json({ success: false, message: "Server error fetching farmers" });
  }
};

// --- DEACTIVATE / ACTIVATE A FARMER ---
// Used if a farmer wants to stop receiving messages
export const toggleFarmerStatus = async (req, res) => {
  try {
    const farmerId = req.params.id; // Gets the ID from the URL (e.g., /api/farmers/5/status)
    const { isActive } = req.body; // Expects true or false from the frontend

    const sqlQuery = `
      UPDATE farmers 
      SET is_active = $1 
      WHERE id = $2 
      RETURNING id, full_name, is_active;
    `;
    const result = await query(sqlQuery, [isActive, farmerId]);

    if (result.rows.length === 0) {
      return res
        .status(404)
        .json({ success: false, message: "Farmer not found" });
    }

    res.status(200).json({
      success: true,
      message: `Farmer status updated to ${isActive ? "Active" : "Inactive"}`,
      data: result.rows[0],
    });
  } catch (error) {
    console.error("Error updating farmer status:", error);
    res
      .status(500)
      .json({ success: false, message: "Server error updating status" });
  }
};
