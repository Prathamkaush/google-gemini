import express from "express";
import pool from "../config/db.js";

const router = express.Router();

// POST /api/feedback — save feedback
router.post("/", async (req, res) => {
  const { name, message } = req.body;

  if (!name || !message) {
    return res.status(400).json({ error: "Name and message are required." });
  }

  try {
    await pool.query(
      "INSERT INTO feedbacks (name, message) VALUES ($1, $2)",
      [name, message]
    );

    res.status(201).json({
      success: true,
      message: "Feedback submitted successfully!",
    });
  } catch (err) {
    console.error("❌ Error saving feedback:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// GET /api/feedback — (optional) view all feedbacks (for admin)
router.get("/", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT * FROM feedbacks ORDER BY created_at DESC"
    );
    res.json(result.rows);
  } catch (err) {
    console.error("❌ Error fetching feedbacks:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
