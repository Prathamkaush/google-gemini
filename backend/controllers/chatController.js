import { GoogleGenerativeAI } from "@google/generative-ai";
import pool from "../config/db.js"; // make sure you’re importing your PostgreSQL pool correctly

const genAI = new GoogleGenerativeAI(process.env.GENAI_API_KEY);

// Generate AI chat response and save it
export const generateChat = async (req, res) => {
  const { prompt } = req.body;
  const userId = req.user.id;

  if (!prompt) {
    return res.status(400).json({ error: "Prompt is required" });
  }

  try {
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    const result = await model.generateContent(prompt);
    const text = result.response.text();

    // Save chat in database
    await pool.query(
      "INSERT INTO chats (user_id, prompt, response) VALUES ($1, $2, $3)",
      [userId, prompt, text]
    );

    res.json({ response: text });
  } catch (err) {
    console.error("Gemini error:", err);
    res.status(500).json({ error: "AI generation failed" });
  }
};

// ✅ Fetch all chats for the logged-in user
export const getUserChats = async (req, res) => {
  const userId = req.user.id;

  try {
    const result = await pool.query(
      "SELECT id, prompt, response, created_at FROM chats WHERE user_id = $1 ORDER BY created_at DESC",
      [userId]
    );

    res.json(result.rows);
  } catch (err) {
    console.error("Error fetching chats:", err);
    res.status(500).json({ error: "Failed to fetch user chats" });
  }
};
// Delete a chat by ID
export const deleteChat = async (req, res) => {
  const chatId = req.params.id;
  const userId = req.user.id;

  try {
    // Only delete chat if it belongs to the logged-in user
    const result = await pool.query(
      "DELETE FROM chats WHERE id = $1 AND user_id = $2 RETURNING *",
      [chatId, userId]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ error: "Chat not found or you do not have permission" });
    }

    res.json({ message: "Chat deleted successfully" });
  } catch (err) {
    console.error("Error deleting chat:", err);
    res.status(500).json({ error: "Failed to delete chat" });
  }
};
