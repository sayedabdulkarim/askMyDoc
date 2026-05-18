import io
import os
from pypdf import PdfReader
from langchain.schema import Document
from langchain.text_splitter import RecursiveCharacterTextSplitter
from langchain_community.embeddings import HuggingFaceEmbeddings
from langchain_pinecone import PineconeVectorStore

_embeddings = None

def get_embeddings():
    global _embeddings
    if _embeddings is None:
        _embeddings = HuggingFaceEmbeddings(
            model_name="sentence-transformers/all-MiniLM-L6-v2"
        )
    return _embeddings


async def process_pdf(content: bytes, doc_id: str, filename: str) -> int:
    reader = PdfReader(io.BytesIO(content))

    documents = []
    for i, page in enumerate(reader.pages):
        text = page.extract_text()
        if text and text.strip():
            documents.append(Document(
                page_content=text,
                metadata={"page": i + 1, "doc_id": doc_id, "filename": filename},
            ))

    if not documents:
        raise ValueError("No text could be extracted from this PDF.")

    splitter = RecursiveCharacterTextSplitter(
        chunk_size=1000,
        chunk_overlap=200,
        separators=["\n\n", "\n", " ", ""],
    )
    chunks = splitter.split_documents(documents)

    PineconeVectorStore.from_documents(
        chunks,
        get_embeddings(),
        index_name=os.environ["PINECONE_INDEX_NAME"],
        namespace=doc_id,
    )

    return len(chunks)
