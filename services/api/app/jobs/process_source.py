from __future__ import annotations

import logging
from typing import Any

from supabase import Client  # type: ignore[import-untyped]

from app.config import settings
from app.db.queries import (
    get_item,
    get_messages_by_source,
    get_source,
    insert_entity,
    insert_item,
    insert_suggestion,
    update_item_embedding,
    update_source_status,
)
from app.providers.base import LLMProvider
from app.services.embeddings import chunk_text, embed_texts
from app.services.extraction import extract_entities

logger = logging.getLogger(__name__)


def process_source(
    source_id: str,
    user_id: str,
    db: Client,
    provider: LLMProvider,
) -> None:
    """Background processing job for a source.

    Steps:
    1. Mark the source as *processing*.
    2. For ``whatsapp_export`` sources: messages are already stored; create
       items from them.
    3. For other source types: create one item from ``raw_content``.
    4. For each item: run extraction (retry once on failure), save entities
       and suggestions.
    5. Embed all items (first chunk embedding stored on the item row).
    6. Mark the source as *completed* or *failed*.
    """
    try:
        update_source_status(db, source_id, "processing")
        source = get_source(db, source_id, user_id)
        if not source:
            logger.error("Source %s not found for user %s", source_id, user_id)
            return

        if source["type"] == "whatsapp_export":
            messages = get_messages_by_source(db, source_id)
            for msg in messages:
                _process_message_to_item(db, provider, source_id, msg)
        else:
            content = source.get("raw_content") or ""
            if content:
                item = insert_item(
                    db, source_id, source["type"], content, None, None
                )
                _process_item(db, provider, item["id"], content)

        update_source_status(db, source_id, "completed")
    except Exception as exc:
        logger.error("Failed to process source %s: %s", source_id, exc)
        update_source_status(db, source_id, "failed")


def _process_message_to_item(
    db: Client,
    provider: LLMProvider,
    source_id: str,
    msg: dict[str, Any],
) -> None:
    """Create an item row from a message and run extraction + embedding."""
    item = insert_item(
        db,
        source_id,
        "message",
        msg["content"],
        msg.get("sender"),
        msg.get("timestamp"),
    )
    # Skip LLM extraction for media-only messages
    if msg.get("is_media"):
        return
    _process_item(db, provider, item["id"], msg["content"])


def _process_item(
    db: Client,
    provider: LLMProvider,
    item_id: str,
    content: str,
) -> None:
    """Run extraction and embedding for one item.  Retries extraction once."""
    # --- Extraction (retry once on failure) ---
    for attempt in range(2):
        try:
            result = extract_entities(content, provider, settings.llm_model)

            item = get_item(db, item_id)
            source_id = item["source_id"] if item else None

            for entity in result.entities:
                try:
                    insert_entity(
                        db,
                        source_id,
                        item_id,
                        entity.entity_type,
                        entity.value,
                        entity.confidence,
                    )
                except Exception as exc:
                    logger.warning("Failed to insert entity: %s", exc)

            for action in result.suggested_actions:
                try:
                    insert_suggestion(
                        db, item_id, action.suggestion_type, action.payload
                    )
                except Exception as exc:
                    logger.warning("Failed to insert suggestion: %s", exc)

            break  # Success — exit retry loop
        except Exception as exc:
            if attempt == 1:
                logger.error(
                    "Extraction failed for item %s after 2 attempts: %s",
                    item_id,
                    exc,
                )

    # --- Embedding ---
    try:
        chunks = chunk_text(content)
        embeddings = embed_texts(chunks, provider, settings.embedding_model)
        # MVP: store only the first chunk's embedding on the item row.
        # For production, create one item row per chunk or store all embeddings
        # in a separate chunks table so long content is fully retrievable.
        if embeddings:
            update_item_embedding(db, item_id, embeddings[0])
            if len(embeddings) > 1:
                logger.info(
                    "Item %s: %d chunks, stored embedding for chunk[0] only (MVP limit)",
                    item_id,
                    len(embeddings),
                )
    except Exception as exc:
        logger.error("Embedding failed for item %s: %s", item_id, exc)
