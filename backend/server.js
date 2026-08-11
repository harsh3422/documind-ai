import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import documentsRouter from "./src/routes/documents.js";
import chatRouter from "./src/routes/chat.js";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json({ limit: "10mb" }));

app.use("/api/documents", documentsRouter);
app.use("/api/chat", chatRouter);

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", service: "DocuMind AI backend" });
});

// Serve the frontend (static files) in production/demo mode
app.use(express.static(path.join(__dirname, "..", "frontend", "public")));

app.listen(PORT, () => {
  console.log(`DocuMind AI backend running on http://localhost:${PORT}`);
});
