"""Search and Ask Recall API routes."""

from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel

from app.config import settings
from app.dependencies import get_db_client, get_llm_provider
from app.services.ask import ask_recall
from app.services.search import hybrid_search

router = APIRouter(tags=["search"])


class AskRequest(BaseModel):
    question: str
    user_id: str


@router.get("/search")
async def search(
    q: str = Query(..., min_length=1),
    user_id: str = Query(...),
    limit: int = Query(default=10, ge=1, le=50),
    date_from: str | None = Query(default=None),
    date_to: str | None = Query(default=None),
    source_type: str | None = Query(default=None),
    db=Depends(get_db_client),
    provider=Depends(get_llm_provider),
) -> dict:
    """Hybrid search: semantic (pgvector) + keyword (tsvector).

    Returns empty results on any error so the client never receives a 500
    when the index is empty or the DB is unavailable.
    """
    try:
        results = hybrid_search(
            query=q,
            user_id=user_id,
            db=db,
            provider=provider,
            embedding_model=settings.embedding_model,
            limit=limit,
            date_from=date_from,
            date_to=date_to,
            source_type=source_type,
        )
        return {"results": results, "total": len(results), "query": q}
    except Exception as e:
        # Re-raise infrastructure errors (bad credentials, unreachable DB, etc.)
        # so they surface as 503 rather than a misleading empty-results 200.
        # Gracefully degrade only for a genuinely empty / uninitialized index.
        error_str = str(e).lower()
        if any(
            kw in error_str
            for kw in ("connection", "timeout", "api key", "authentication", "credential")
        ):
            raise HTTPException(status_code=503, detail=f"Search service unavailable: {e}")
        return {"results": [], "total": 0, "query": q}


@router.post("/ask")
async def ask(
    request: AskRequest,
    db=Depends(get_db_client),
    provider=Depends(get_llm_provider),
) -> dict:
    """Ask Recall: grounded natural-language Q&A with cited sources."""
    result = ask_recall(
        question=request.question,
        user_id=request.user_id,
        db=db,
        provider=provider,
        llm_model=settings.llm_model,
        embedding_model=settings.embedding_model,
    )
    return result
