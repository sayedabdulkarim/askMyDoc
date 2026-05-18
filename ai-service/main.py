import os
import uuid
from contextlib import asynccontextmanager

from dotenv import load_dotenv
load_dotenv()

# LangSmith tracing
os.environ.setdefault("LANGCHAIN_TRACING_V2", os.getenv("LANGCHAIN_TRACING_V2", "false"))
os.environ.setdefault("LANGCHAIN_PROJECT", os.getenv("LANGCHAIN_PROJECT", "AskMyDoc"))

from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from services.pdf_service import process_pdf
from services.qa_service import answer_question


@asynccontextmanager
async def lifespan(app: FastAPI):
    print("AskMyDoc AI Service started")
    yield
    print("AskMyDoc AI Service shutting down")


app = FastAPI(title="AskMyDoc AI Service", version="1.0.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class QuestionRequest(BaseModel):
    question: str
    doc_id: str


class IngestResponse(BaseModel):
    doc_id: str
    filename: str
    chunks: int
    status: str


class AnswerResponse(BaseModel):
    answer: str
    doc_id: str


@app.get("/health")
async def health():
    return {"status": "ok", "service": "ai-service"}


@app.post("/ingest", response_model=IngestResponse)
async def ingest_pdf(file: UploadFile = File(...)):
    if not file.filename or not file.filename.lower().endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Only PDF files are supported")

    if file.size and file.size > 50 * 1024 * 1024:
        raise HTTPException(status_code=413, detail="File too large. Max 50MB.")

    doc_id = str(uuid.uuid4())
    content = await file.read()

    try:
        chunk_count = await process_pdf(content, doc_id, file.filename)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to process PDF: {str(e)}")

    return IngestResponse(
        doc_id=doc_id,
        filename=file.filename,
        chunks=chunk_count,
        status="processed",
    )


@app.post("/ask", response_model=AnswerResponse)
async def ask(request: QuestionRequest):
    if not request.question.strip():
        raise HTTPException(status_code=400, detail="Question cannot be empty")

    try:
        answer = await answer_question(request.question, request.doc_id)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to generate answer: {str(e)}")

    return AnswerResponse(answer=answer, doc_id=request.doc_id)
