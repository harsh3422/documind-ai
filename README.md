# DocuMind AI

**A Retrieval-Augmented Generation (RAG) document Q&A assistant** — upload a PDF or text file, ask questions about it, and get grounded, source-cited answers.

Unlike most "AI wrapper" projects that only call an LLM API, DocuMind AI implements the **retrieval engine from scratch**: a custom TF-IDF vectorizer and cosine-similarity search, with no external embeddings API or vector database. The LLM (Claude) is only used for the final answer generation step, grounded in the chunks the custom retriever finds.

## Why this project

Most beginner "AI projects" are a thin UI wrapped around a single API call. This one is built to demonstrate understanding of how retrieval-augmented generation actually works end-to-end:

- **Text chunking** with configurable overlap to preserve context across chunk boundaries
- **TF-IDF vectorization** implemented from scratch (term frequency, inverse document frequency, no library)
- **Cosine similarity search** over the TF-IDF vectors to rank relevant chunks
- **Grounded generation** — the LLM only answers from retrieved context and is instructed to say when the document doesn't contain the answer, reducing hallucination
- **Source attribution** — every answer shows which chunks (with relevance scores) it was generated from

## Architecture

```
┌──────────────┐      ┌───────────────────┐      ┌──────────────────┐
│   Frontend    │─────▶│   Express Backend  │─────▶│   Claude API      │
│  (Vanilla JS) │      │                    │      │  (generation)     │
└──────────────┘      │  ┌──────────────┐  │      └──────────────────┘
                       │  │ Text Chunker │  │
                       │  └──────┬───────┘  │
                       │         ▼          │
                       │  ┌──────────────┐  │
                       │  │  TF-IDF +    │  │
                       │  │  Cosine Sim  │  │
                       │  │  (custom)    │  │
                       │  └──────────────┘  │
                       └────────────────────┘
```

**Flow:** Document uploaded → cleaned & split into overlapping chunks → TF-IDF index built in memory → user question is vectorized the same way → top-K most similar chunks retrieved via cosine similarity → those chunks are passed as context to Claude → Claude generates a grounded, cited answer.

## Tech Stack

| Layer | Technology |
|---|---|
| Backend | Node.js, Express |
| Retrieval | Custom TF-IDF + cosine similarity (no external ML library) |
| Generation | Anthropic Claude API |
| File parsing | pdf-parse (PDF), raw text (TXT) |
| Frontend | Vanilla HTML/CSS/JS (no framework — zero build step) |
| Storage | In-memory (swappable for MongoDB/Postgres) |

## Project Structure

```
documind-ai/
├── backend/
│   ├── server.js                 # Express app entry point
│   ├── src/
│   │   ├── routes/
│   │   │   ├── documents.js      # Upload / list / delete documents
│   │   │   └── chat.js           # RAG query endpoint
│   │   ├── services/
│   │   │   ├── textProcessor.js  # Cleaning + chunking
│   │   │   ├── vectorSearch.js   # TF-IDF + cosine similarity (core AI logic)
│   │   │   └── claudeService.js  # LLM generation call
│   │   └── store/db.js           # In-memory document store
│   └── .env.example
├── frontend/
│   └── public/                   # index.html, style.css, app.js
└── README.md
```

## Getting Started

### Prerequisites
- Node.js 18+
- An Anthropic API key ([console.anthropic.com](https://console.anthropic.com))

### Setup

```bash
git clone https://github.com/<your-username>/documind-ai.git
cd documind-ai/backend
npm install
cp .env.example .env
# add your ANTHROPIC_API_KEY inside .env
npm start
```

Open `http://localhost:5000` in your browser. Upload a PDF/TXT (or paste text), then ask questions about it.

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/documents/upload` | Upload a file or raw text, returns document ID |
| GET | `/api/documents` | List all uploaded documents |
| DELETE | `/api/documents/:id` | Remove a document |
| POST | `/api/chat` | Ask a question: `{ docId, question, history }` |

## Design Decisions

- **Why TF-IDF instead of embeddings API?** Zero extra API cost/latency for retrieval, fully explainable and deterministic, and it runs offline — the only external call is the final generation step.
- **Why in-memory store instead of a DB?** Keeps the project runnable with zero setup for demo/review purposes. The store is abstracted behind a small interface (`src/store/db.js`) so swapping in MongoDB is a contained change.
- **Why no frontend framework?** Keeps the reviewer/interviewer able to read the entire client in three small files with no build step.

## Possible Extensions

- Swap in-memory store for MongoDB with persistent chunk/vector storage
- Add real embedding models for improved retrieval quality on larger documents
- Multi-document cross-referencing in a single chat session
- Streaming responses (SSE) for token-by-token answer rendering

## License

MIT
