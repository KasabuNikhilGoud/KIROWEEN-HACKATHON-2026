from datetime import datetime
from typing import Any
from uuid import UUID

from pydantic import BaseModel


class Source(BaseModel):
    id: UUID
    user_id: str
    type: str
    origin: str | None = None
    file_path: str | None = None
    raw_content: str | None = None
    processing_status: str = "pending"
    created_at: datetime


class Message(BaseModel):
    id: UUID
    source_id: UUID
    conversation_name: str | None = None
    sender: str | None = None
    timestamp: datetime | None = None
    content: str
    is_media: bool = False
    media_type: str | None = None
    created_at: datetime


class Item(BaseModel):
    # embedding is vector(1536) in DB; excluded here because vectors are not
    # JSON-serializable and are never returned directly to clients.
    id: UUID
    source_id: UUID
    item_type: str = "message"
    content: str
    sender: str | None = None
    item_timestamp: datetime | None = None
    processing_status: str = "pending"
    created_at: datetime


class Entity(BaseModel):
    id: UUID
    source_id: UUID | None = None
    item_id: UUID | None = None
    entity_type: str
    value: str
    confidence: float | None = None
    created_at: datetime


class Suggestion(BaseModel):
    id: UUID
    item_id: UUID
    suggestion_type: str
    payload: dict[str, Any] = {}
    status: str = "pending"
    created_at: datetime


class SuggestionWithContext(Suggestion):
    item_content: str
    item_sender: str | None = None
    item_timestamp: datetime | None = None
    source_id: UUID


class SearchResult(BaseModel):
    item_id: UUID
    content: str
    sender: str | None = None
    item_timestamp: datetime | None = None
    source_id: UUID
    source_type: str
    semantic_score: float = 0.0
    keyword_score: float = 0.0
    hybrid_score: float = 0.0


class Citation(BaseModel):
    item_id: UUID
    content: str
    sender: str | None = None
    item_timestamp: datetime | None = None
    source_id: UUID


class AskResponse(BaseModel):
    answer: str
    citations: list[Citation]
    chunks_used: int


class IngestExportResponse(BaseModel):
    source_id: UUID
    message_count: int
    skipped_count: int


class IngestItemResponse(BaseModel):
    item_id: UUID
