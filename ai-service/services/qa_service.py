import os
from langchain_openai import ChatOpenAI
from langchain_pinecone import PineconeVectorStore
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.output_parsers import StrOutputParser
from langchain_core.runnables import RunnablePassthrough
from services.pdf_service import get_embeddings

SYSTEM_PROMPT = """You are a precise document assistant. Answer questions based ONLY on the content of the provided document.

Rules:
- Answer only from the document context below
- If the answer is not in the document, say: "I couldn't find this information in the document."
- Be concise and factual
- Quote relevant parts of the document when helpful

Document context:
{context}"""

prompt = ChatPromptTemplate.from_messages([
    ("system", SYSTEM_PROMPT),
    ("human", "{question}"),
])


def _format_docs(docs) -> str:
    return "\n\n---\n\n".join(
        f"[Page {doc.metadata.get('page', '?')}] {doc.page_content}" for doc in docs
    )


async def answer_question(question: str, doc_id: str) -> str:
    vector_store = PineconeVectorStore(
        index_name=os.environ["PINECONE_INDEX_NAME"],
        embedding=get_embeddings(),
        namespace=doc_id,
    )

    retriever = vector_store.as_retriever(
        search_type="similarity",
        search_kwargs={"k": 5},
    )

    # OpenRouter as LLM backend
    llm = ChatOpenAI(
        model=os.environ.get("OPENROUTER_MODEL", "openai/gpt-3.5-turbo"),
        openai_api_key=os.environ["OPENROUTER_API_KEY"],
        openai_api_base="https://openrouter.ai/api/v1",
        temperature=0,
    )

    chain = (
        {"context": retriever | _format_docs, "question": RunnablePassthrough()}
        | prompt
        | llm
        | StrOutputParser()
    )

    return await chain.ainvoke(question)
