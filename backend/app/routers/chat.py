from fastapi import APIRouter, Depends, HTTPException

from app.models import ChatRequest, ChatResponse, Source
from app.services import vectorstore, llm
from app.auth import verify_access
from app.config import get_settings

router = APIRouter(prefix="/api", tags=["chat"])
settings = get_settings()


@router.post("/chat", response_model=ChatResponse, dependencies=[Depends(verify_access)])
async def chat(req: ChatRequest):
    question = req.question.strip()
    if not question:
        raise HTTPException(400, "Question cannot be empty.")

    try:
        query_vector = llm.embed_query(question)
        hits = vectorstore.search(query_vector, settings.top_k, req.standard, req.subject_filter)
    except Exception as e:
        raise HTTPException(500, f"Search failed: {e}")

    sources = [
        Source(
            document_name=h.payload.get("document_name", "unknown"),
            subject=h.payload.get("subject"),
            chunk_text=h.payload.get("text", ""),
            page=h.payload.get("page"),
            score=h.score,
        )
        for h in hits
    ]

    try:
        answer = llm.generate_answer(question, [s.chunk_text for s in sources])
    except Exception as e:
        raise HTTPException(500, f"Answer generation failed: {e}")
    return ChatResponse(answer=answer, sources=sources)
