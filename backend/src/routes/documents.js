import express from "express";
import multer from "multer";
import { nanoid } from "nanoid";
import pdfParse from "pdf-parse/lib/pdf-parse.js";
import { chunkText } from "../services/textProcessor.js";
import { buildIndex } from "../services/vectorSearch.js";
import { store } from "../store/db.js";

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 10 * 1024 * 1024 } });

router.post("/upload", upload.single("file"), async (req, res) => {
  try {
    let rawText = "";
    let name = "Untitled";

    if (req.file) {
      name = req.file.originalname;
      if (req.file.mimetype === "application/pdf") {
        const parsed = await pdfParse(req.file.buffer);
        rawText = parsed.text;
      } else {
        rawText = req.file.buffer.toString("utf-8");
      }
    } else if (req.body.text) {
      rawText = req.body.text;
      name = req.body.name || "Pasted text";
    } else {
      return res.status(400).json({ error: "Provide a file or raw text." });
    }

    if (!rawText.trim()) {
      return res.status(400).json({ error: "No extractable text found in document." });
    }

    const chunks = chunkText(rawText);
    const index = buildIndex(chunks);

    const doc = {
      id: nanoid(10),
      name,
      chunks,
      chunkCount: chunks.length,
      index,
      createdAt: new Date().toISOString(),
    };

    store.save(doc);

    res.json({
      id: doc.id,
      name: doc.name,
      chunkCount: doc.chunkCount,
      createdAt: doc.createdAt,
    });
  } catch (err) {
    console.error("Upload error:", err);
    res.status(500).json({ error: "Failed to process document." });
  }
});

router.get("/", (req, res) => {
  res.json(store.list());
});

router.delete("/:id", (req, res) => {
  const ok = store.delete(req.params.id);
  res.json({ deleted: ok });
});

export default router;
