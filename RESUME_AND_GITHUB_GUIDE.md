# GitHub Par Kaise Daalein

Terminal khol ke `documind-ai` folder ke andar ye commands chalao:

```bash
git add .
git commit -m "Initial commit: DocuMind AI - RAG document Q&A assistant"
```

GitHub par jaake naya repo banao (name: `documind-ai`), **README/gitignore add mat karna** (already hai). Fir:

```bash
git remote add origin https://github.com/<your-username>/documind-ai.git
git branch -M main
git push -u origin main
```

## Demo Ke Liye (Recording/Screenshot)

1. `cd backend && npm install`
2. `.env` file banao, `.env.example` copy karke, apni Anthropic API key daalo
3. `npm start`
4. Browser me `http://localhost:5000` kholo
5. Koi PDF/text upload karo, kuch questions poochho
6. Screen recording le lo (Loom ya OBS) — README me GIF/screenshot daal sakte ho baad me

Agar live demo link chahiye resume ke liye: Render.com ya Railway.app pe free tier me deploy kar sakte ho (dono Node.js support karte hain).

---

# Resume Bullet Points (copy-paste ready)

**Project title:** DocuMind AI — RAG-based Document Q&A Assistant

Use 3-4 bullets, tech role ke hisab se:

- Built a full-stack Retrieval-Augmented Generation (RAG) system from scratch using Node.js/Express, implementing a custom TF-IDF vectorizer and cosine-similarity search engine for document retrieval — no external embeddings API used.
- Designed a text chunking pipeline with configurable overlap to preserve semantic context, achieving accurate retrieval across multi-page PDF documents.
- Integrated Anthropic's Claude API for grounded answer generation, engineering prompts to cite sources and prevent hallucination when context is insufficient.
- Architected a RESTful API (upload, chat, document management endpoints) and a zero-dependency vanilla JS frontend, keeping the project fully self-contained and demo-ready with no build step.

**Skills to list:** Node.js, Express.js, REST APIs, LLM Integration (Claude API), Information Retrieval, TF-IDF, Vector Search, Prompt Engineering, JavaScript (ES6+), Git/GitHub

**One-line project summary (for resume header):**
"Built and deployed an AI-powered RAG document assistant with a hand-implemented TF-IDF retrieval engine and LLM-based grounded generation."

## Interview Mein Kya Bolna Hai

Agar poochhein "how does RAG work" ya "explain your project":

1. **Problem**: LLMs don't know about your private documents and can hallucinate.
2. **My approach**: Split document into overlapping chunks → convert each chunk + the user's question into TF-IDF vectors → find the most similar chunks using cosine similarity → send only those relevant chunks to Claude as context → Claude answers grounded in that context only.
3. **Why I built TF-IDF myself instead of using an embeddings API**: Wanted to actually understand the retrieval mechanics rather than treat it as a black box, plus it removes an external dependency and cost.
4. **Trade-off I'd mention**: TF-IDF is keyword-based, not true semantic understanding — for production I'd swap it for a proper embedding model (e.g., sentence-transformers) while keeping the same architecture.

This last point is important — it shows you understand the limitation and know the next step, which is exactly what interviewers want to hear.
