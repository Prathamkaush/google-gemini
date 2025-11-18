import express from "express";
import { generateChat, getUserChats, deleteChat } from "../controllers/chatController.js";
import { verifyToken } from "../middleware/authMiddleware.js"; // assuming you have auth middleware

const router = express.Router();

router.post("/", verifyToken, generateChat);
router.get("/", verifyToken, getUserChats);
router.delete("/:id", verifyToken, deleteChat); // ✅ DELETE route

export default router;
