import pg from "pg";
import dotenv from "dotenv";

dotenv.config();

const { Pool } = pg;

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

pool.on("connect", () => {
  console.log("Connected to Neon PostgreSQL database");
});

// Export a query helper function
export const query = (text, params) => pool.query(text, params);
