from __future__ import annotations

from typing import Any

from supabase import Client  # type: ignore[import-untyped]


# ---------------------------------------------------------------------------
# Sources
# ---------------------------------------------------------------------------


def insert_source(
    db: Client,
    user_id: str,
    type: str,
    origin: str | None,
    raw_content: str | None,
) -> dict[str, Any]:
    """Insert a source record and return it."""
    result = (
        db.table("sources")
        .insert(
            {
                "user_id": user_id,
                "type": type,
                "origin": origin,
                "raw_content": raw_content,
                "processing_status": "pending",
            }
        )
        .execute()
    )
    return result.data[0]


def update_source_status(db: Client, source_id: str, status: str) -> None:
    """Update the processing_status of a source."""
    db.table("sources").update({"processing_status": status}).eq("id", source_id).execute()


def get_source(db: Client, source_id: str, user_id: str) -> dict[str, Any] | None:
    """Get a source by ID, scoped to user_id."""
    result = (
        db.table("sources")
        .select("*")
        .eq("id", source_id)
        .eq("user_id", user_id)
        .execute()
    )
    return result.data[0] if result.data else None


# ---------------------------------------------------------------------------
# Messages
# ---------------------------------------------------------------------------


def insert_message(
    db: Client,
    source_id: str,
    sender: str | None,
    timestamp: str | None,
    content: str,
    is_media: bool,
    media_type: str | None,
    conversation_name: str | None = None,
) -> dict[str, Any]:
    """Insert a message record and return it."""
    result = (
        db.table("messages")
        .insert(
            {
                "source_id": source_id,
                "sender": sender,
                "timestamp": timestamp,
                "content": content,
                "is_media": is_media,
                "media_type": media_type,
                "conversation_name": conversation_name,
            }
        )
        .execute()
    )
    return result.data[0]


def get_messages_by_source(db: Client, source_id: str) -> list[dict[str, Any]]:
    """Get all messages for a source."""
    result = (
        db.table("messages")
        .select("*")
        .eq("source_id", source_id)
        .execute()
    )
    return result.data or []


# ---------------------------------------------------------------------------
# Items
# ---------------------------------------------------------------------------


def insert_item(
    db: Client,
    source_id: str,
    item_type: str,
    content: str,
    sender: str | None,
    item_timestamp: str | None,
) -> dict[str, Any]:
    """Insert an item record (without embedding yet) and return it."""
    result = (
        db.table("items")
        .insert(
            {
                "source_id": source_id,
                "item_type": item_type,
                "content": content,
                "sender": sender,
                "item_timestamp": item_timestamp,
                "processing_status": "pending",
            }
        )
        .execute()
    )
    return result.data[0]


def update_item_embedding(
    db: Client, item_id: str, embedding: list[float]
) -> None:
    """Update the embedding vector for an item."""
    db.table("items").update({"embedding": embedding}).eq("id", item_id).execute()


def get_item(db: Client, item_id: str) -> dict[str, Any] | None:
    """Get a single item by ID."""
    result = db.table("items").select("*").eq("id", item_id).execute()
    return result.data[0] if result.data else None


def get_items_by_source(
    db: Client, source_id: str, user_id: str
) -> list[dict[str, Any]]:
    """Get all items for a source, scoped to user via source join."""
    # Join through sources to enforce user ownership
    result = (
        db.table("items")
        .select("*, sources!inner(user_id)")
        .eq("source_id", source_id)
        .eq("sources.user_id", user_id)
        .execute()
    )
    return result.data or []


# ---------------------------------------------------------------------------
# Entities
# ---------------------------------------------------------------------------


def insert_entity(
    db: Client,
    source_id: str | None,
    item_id: str,
    entity_type: str,
    value: str,
    confidence: float | None,
) -> dict[str, Any]:
    """Insert an entity record and return it."""
    result = (
        db.table("entities")
        .insert(
            {
                "source_id": source_id,
                "item_id": item_id,
                "entity_type": entity_type,
                "value": value,
                "confidence": confidence,
            }
        )
        .execute()
    )
    return result.data[0]


# ---------------------------------------------------------------------------
# Suggestions
# ---------------------------------------------------------------------------


def insert_suggestion(
    db: Client,
    item_id: str,
    suggestion_type: str,
    payload: dict[str, Any],
) -> dict[str, Any]:
    """Insert a suggestion record and return it."""
    result = (
        db.table("suggestions")
        .insert(
            {
                "item_id": item_id,
                "suggestion_type": suggestion_type,
                "payload": payload,
                "status": "pending",
            }
        )
        .execute()
    )
    return result.data[0]


def get_suggestions_for_user(
    db: Client,
    user_id: str,
    status: str | None = None,
) -> list[dict[str, Any]]:
    """Get all suggestions for a user's items. Scoped via items->sources->user_id.

    Flattens the nested ``items`` join into top-level fields so the result
    matches the ``SuggestionWithContext`` Pydantic model and the frontend type
    (which expect ``item_content``, ``item_sender``, ``item_timestamp``,
    ``source_id`` at the top level, not nested under ``items``).
    """
    query = (
        db.table("suggestions")
        .select(
            "*, items!inner(id, content, sender, item_timestamp, source_id, sources!inner(user_id, type))"
        )
        .eq("items.sources.user_id", user_id)
    )
    if status is not None:
        query = query.eq("status", status)
    result = query.order("created_at", desc=True).execute()
    rows = result.data or []

    # Flatten the nested items join into top-level fields for SuggestionWithContext
    flattened: list[dict[str, Any]] = []
    for row in rows:
        item = row.pop("items", {}) or {}
        # Supabase may return a list when using !inner joins
        if isinstance(item, list):
            item = item[0] if item else {}
        row["item_content"] = item.get("content", "")
        row["item_sender"] = item.get("sender")
        row["item_timestamp"] = item.get("item_timestamp")
        row["source_id"] = item.get("source_id", "")
        flattened.append(row)
    return flattened


def update_suggestion_status(
    db: Client,
    suggestion_id: str,
    status: str,
    user_id: str,
) -> dict[str, Any] | None:
    """Update suggestion status, verifying it belongs to the user."""
    # First verify ownership via join
    check = (
        db.table("suggestions")
        .select("id, items!inner(source_id, sources!inner(user_id))")
        .eq("id", suggestion_id)
        .eq("items.sources.user_id", user_id)
        .execute()
    )
    if not check.data:
        return None
    result = (
        db.table("suggestions")
        .update({"status": status})
        .eq("id", suggestion_id)
        .execute()
    )
    return result.data[0] if result.data else None


def get_suggestion_with_context(
    db: Client,
    suggestion_id: str,
    user_id: str,
) -> dict[str, Any] | None:
    """Get a single suggestion with item context, scoped to user."""
    result = (
        db.table("suggestions")
        .select(
            "*, items!inner(id, content, sender, item_timestamp, source_id, sources!inner(user_id, type))"
        )
        .eq("id", suggestion_id)
        .eq("items.sources.user_id", user_id)
        .execute()
    )
    return result.data[0] if result.data else None
