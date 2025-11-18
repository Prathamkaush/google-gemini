import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import authRoutes from "./routes/authRoutes.js";
import chatRoutes from "./routes/chatRoutes.js";
import feedbackRoutes from "./routes/feedback.js";



dotenv.config();

const corsOptions = {
  origin: "http://localhost:5173",
  credentials: true,
};


const app = express();
app.use(express.json());
app.use(cors(corsOptions));


app.use("/api/auth", authRoutes);
app.use("/api/chats", chatRoutes);
app.use("/api/feedback", feedbackRoutes);
console.log("✅ Feedback route loaded successfully");

app.get("/", (req, res) => {
  res.send("Gemini Backend Running...");
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
