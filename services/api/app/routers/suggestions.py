from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException, Query

from app.db import queries
from app.dependencies import get_db_client

router = APIRouter(prefix="/suggestions", tags=["suggestions"])


@router.get("")
async def list_suggestions(
    user_id: str = Query(...),
    status: str | None = Query(
        default=None,
        description="Filter by status: pending|approved|rejected",
    ),
    db=Depends(get_db_client),
) -> dict:
    """List suggestions for a user. Scoped by user_id via items->sources join."""
    suggestions = queries.get_suggestions_for_user(db, user_id, status)
    return {"suggestions": suggestions, "total": len(suggestions)}


@router.post("/{suggestion_id}/approve")
async def approve_suggestion(
    suggestion_id: str,
    user_id: str = Query(...),
    db=Depends(get_db_client),
) -> dict:
    """
    Approve a suggestion.

    MVP: sets status to 'approved'. NO external side effects (no email, no calendar).
    """
    updated = queries.update_suggestion_status(db, suggestion_id, "approved", user_id)
    if updated is None:
        raise HTTPException(status_code=404, detail="Suggestion not found or access denied")
    return {"id": suggestion_id, "status": "approved"}


@router.post("/{suggestion_id}/reject")
async def reject_suggestion(
    suggestion_id: str,
    user_id: str = Query(...),
    db=Depends(get_db_client),
) -> dict:
    """
    Reject a suggestion.

    Sets status to 'rejected'. Rejected suggestions are hidden from the default listing.
    """
    updated = queries.update_suggestion_status(db, suggestion_id, "rejected", user_id)
    if updated is None:
        raise HTTPException(status_code=404, detail="Suggestion not found or access denied")
    return {"id": suggestion_id, "status": "rejected"}
