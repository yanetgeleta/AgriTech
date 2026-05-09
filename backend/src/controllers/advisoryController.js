import { query } from "../config/db.js";

export const createAdvisory = async (req, res) => {
  try {
    const {
      season_name,
      marketPrices,
      cropGuidance,
      soilData,
      weatherForecast,
      compiledMessage,
    } = req.body;

    const sqlQuery = `
      INSERT INTO advisories 
      (season_name, market_prices, crop_guidance, soil_data, weather_forecast, compiled_message) 
      VALUES ($1, $2, $3, $4, $5, $6) 
      RETURNING *;
    `;

    const values = [
      season_name,
      JSON.stringify(marketPrices),
      JSON.stringify(cropGuidance),
      JSON.stringify(soilData),
      weatherForecast,
      compiledMessage,
    ];

    const result = await query(sqlQuery, values);

    // TODO: Trigger SMS queue here

    res.status(201).json({
      success: true,
      message: "Advisory saved successfully",
      data: result.rows[0],
    });
  } catch (error) {
    console.error("Error saving advisory:", error);
    res.status(500).json({ success: false, error: "Internal Server Error" });
  }
};
