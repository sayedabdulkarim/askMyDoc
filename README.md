# AskMyDoc — AI Document Assistant

> Upload any PDF → Ask questions → Get answers grounded in your document using RAG

**Live Demo:** _coming soon after deployment_

---

## What is this?

AskMyDoc is a full-stack AI-powered document assistant. Upload any PDF and chat with it. The AI reads only your document — no hallucinations, no made-up facts.

Built with a production-grade RAG (Retrieval Augmented Generation) pipeline:
- PDF is chunked and embedded into a vector database
- On each question, the most relevant chunks are retrieved
- GPT answers strictly from those chunks
- Every LLM call is traced and monitored via LangSmith

---

## Tech Stack

| Layer | Tech |
|-------|------|
| Frontend | React + TypeScript + Tailwind CSS |
| Backend | Node.js + Express |
| AI Service | Python + FastAPI + LangChain |
| LLM | OpenRouter (GPT-3.5 / GPT-4) |
| Embeddings | HuggingFace `all-MiniLM-L6-v2` |
| Vector DB | Pinecone |
| Monitoring | LangSmith |
| Deploy | Railway + Vercel |

---

## Architecture

```
Browser (React)
    ↓  POST /api/upload  (PDF file)
    ↓  POST /api/ask     (question + doc_id)
Node.js Backend (Express)
    ↓  forwards to
Python AI Service (FastAPI)
    ├── /ingest  →  PDF → chunks → embeddings → Pinecone
    └── /ask     →  question → retrieve chunks → LLM → answer
                                                    ↓
                                               LangSmith (monitoring)
```

---

## Features

- **Drag & drop PDF upload** — up to 50MB
- **Per-document namespacing** — each PDF gets its own Pinecone namespace
- **Grounded answers** — AI only answers from document content
- **LangSmith tracing** — every LLM call monitored (latency, tokens, cost)
- **Dark UI** — clean, minimal interface

---

## Run Locally

### Prerequisites
- Node.js 18+
- Python 3.10+
- Pinecone account (free) — index: `askmydoc`, dim: `384`, metric: `cosine`
- OpenRouter API key (free tier available)
- LangSmith API key (free)

### 1. Clone & setup env

```bash
git clone <repo-url>
cd AskMyDoc
```

Create `ai-service/.env`:
```env
OPENROUTER_API_KEY=your_key
OPENROUTER_MODEL=openai/gpt-3.5-turbo
PINECONE_API_KEY=your_key
PINECONE_INDEX_NAME=askmydoc
LANGCHAIN_TRACING_V2=true
LANGCHAIN_API_KEY=your_key
LANGCHAIN_PROJECT=AskMyDoc
```

Create `backend/.env`:
```env
PORT=5001
AI_SERVICE_URL=http://localhost:8000
NODE_ENV=development
```

### 2. AI Service

```bash
cd ai-service
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
python -m uvicorn main:app --reload --port 8000
```

### 3. Backend

```bash
cd backend
npm install
npm run dev
```

### 4. Frontend

```bash
cd frontend
npm install
npm run dev
# → http://localhost:3000
```

---

## Deployment

- **Backend + AI Service** → [Railway](https://railway.app)
- **Frontend** → [Vercel](https://vercel.com)

---

## Monitoring & Infrastructure

| Service | Dashboard | Purpose |
|---------|-----------|---------|
| LangSmith | [smith.langchain.com](https://smith.langchain.com) | LLM traces, latency, token usage |
| Pinecone | [app.pinecone.io](https://app.pinecone.io) | Vector DB — index: `askmydoc` |

---

## JD Skills Covered

| Skill | How |
|-------|-----|
| React + TypeScript | Frontend |
| Node.js + Express | Backend API |
| Python scripting | FastAPI AI service |
| LLM integration | OpenRouter / GPT |
| Prompt engineering | Grounded system prompts |
| RAG | Core pipeline |
| Vector DB | Pinecone |
| LLM monitoring | LangSmith tracing |
| LLM frameworks | LangChain LCEL |

---

<p align="center">Made with ❤️ by <strong>Sayed Abdul Karim</strong></p>
