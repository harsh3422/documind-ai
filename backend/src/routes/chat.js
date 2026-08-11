import express from "express";
import { store } from "../store/db.js";
import { generateAnswer } from "../services/claudeService.js";

const router = express.Router();

router.post("/", async (req, res) => {
  try {
    const { docId, question, history } = req.body;

    if (!docId || !question) {
      return res.status(400).json({ error: "docId and question are required." });
    }

    const doc = store.get(docId);
    if (!doc) {
      return res.status(404).json({ error: "Document not found. Upload it first." });
    }

    const retrieved = doc.index.search(question, 4);
    const answer = await generateAnswer(question, retrieved, history || []);

    res.json({
      answer,
      sources: retrieved.map((r) => ({
        id: r.chunk.id,
        score: Number(r.score.toFixed(3)),
        preview: r.chunk.text.slice(0, 160) + "...",
      })),
    });
  } catch (err) {
    console.error("Chat error:", err);
    res.status(500).json({ error: "Failed to generate answer." });
  }
});

export default router;
