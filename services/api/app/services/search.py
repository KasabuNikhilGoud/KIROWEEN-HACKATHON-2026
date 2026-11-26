"""Hybrid search service: pgvector semantic + tsvector keyword.

Semantic search uses pgvector cosine similarity. For production, create a Postgres RPC function:

    CREATE OR REPLACE FUNCTION search_items(
        query_embedding vector(1536),
        user_id_param text,
        match_count int
    ) RETURNS TABLE(
        id uuid, content text, sender text, item_timestamp timestamptz,
        source_id uuid, similarity float
    ) AS $$
        SELECT i.id, i.content, i.sender, i.item_timestamp, i.source_id,
               1 - (i.embedding <=> query_embedding) AS similarity
        FROM items i
        JOIN sources s ON i.source_id = s.id
        WHERE s.user_id = user_id_param
          AND i.embedding IS NOT NULL
        ORDER BY i.embedding <=> query_embedding
        LIMIT match_count;
    $$ LANGUAGE sql STABLE;

Then call it via db.rpc('search_items', {'query_embedding': [...], 'user_id_param': '...',
'match_count': 10}). See supabase/migrations/002_search_functions.sql for the full definition
including date/type filters.
"""

from __future__ import annotations

from app.providers.base import LLMProvider
from supabase import Client  # type: ignore[import-untyped]


def hybrid_search(
    query: str,
    user_id: str,
    db: Client,
    provider: LLMProvider,
    embedding_model: str,
    limit: int = 10,
    date_from: str | None = None,
    date_to: str | None = None,
    source_type: str | None = None,
    semantic_weight: float = 0.7,
) -> list[dict]:
    """Hybrid search: pgvector semantic + tsvector keyword.

    Returns a list of dicts with keys: item_id, content, sender,
    item_timestamp, source_id, source_type, semantic_score, keyword_score,
    hybrid_score.
    """
    # Embed the query
    query_embedding = provider.embed([query], model=embedding_model)[0]

    keyword_weight = 1.0 - semantic_weight

    # Try RPC-based semantic search first; fall back to in-process scoring
    semantic_results = _semantic_search(
        db, user_id, query_embedding, limit * 2, date_from, date_to, source_type
    )
    keyword_results = _keyword_search(
        db, user_id, query, limit * 2, date_from, date_to, source_type
    )

    merged = _merge_results(semantic_results, keyword_results, semantic_weight, keyword_weight)
    return sorted(merged, key=lambda x: x["hybrid_score"], reverse=True)[:limit]


def _semantic_search(
    db: Client,
    user_id: str,
    embedding: list[float],
    limit: int,
    date_from: str | None,
    date_to: str | None,
    source_type: str | None,
) -> list[dict]:
    """pgvector cosine similarity search.

    Attempts the search_items RPC first. Falls back to a table scan when
    the RPC is not yet deployed (MVP local mode).
    """
    # Attempt RPC-based vector search
    try:
        params: dict = {
            "query_embedding": embedding,
            "user_id_param": user_id,
            "match_count": limit,
        }
        if date_from is not None:
            params["date_from_param"] = date_from
        if date_to is not None:
            params["date_to_param"] = date_to
        if source_type is not None:
            params["source_type_param"] = source_type

        rpc_result = db.rpc("search_items", params).execute()
        rows = rpc_result.data or []
        return [
            {
                "item_id": row["id"],
                "content": row["content"],
                "sender": row.get("sender"),
                "item_timestamp": row.get("item_timestamp"),
                "source_id": row["source_id"],
                "source_type": row.get("source_type", "unknown"),
                "semantic_score": float(row.get("similarity", 0.0)),
                "keyword_score": 0.0,
            }
            for row in rows
        ]
    except Exception:
        pass

    # Fallback: table scan scoped to user (no vector ordering without RPC)
    try:
        query = (
            db.table("items")
            .select("id, content, sender, item_timestamp, source_id, sources!inner(type, user_id)")
            .eq("sources.user_id", user_id)
        )
        if source_type:
            query = query.eq("sources.type", source_type)
        result = query.limit(limit).execute()
        items = result.data or []

        return [
            {
                "item_id": item["id"],
                "content": item["content"],
                "sender": item.get("sender"),
                "item_timestamp": item.get("item_timestamp"),
                "source_id": item["source_id"],
                "source_type": (
                    item["sources"]["type"]
                    if isinstance(item.get("sources"), dict)
                    else "unknown"
                ),
                "semantic_score": 0.5,  # Placeholder until pgvector RPC is active
                "keyword_score": 0.0,
            }
            for item in items
        ]
    except Exception:
        return []


def _keyword_search(
    db: Client,
    user_id: str,
    query: str,
    limit: int,
    date_from: str | None,
    date_to: str | None,
    source_type: str | None,
) -> list[dict]:
    """tsvector keyword search.

    Attempts the keyword_search_items RPC first; falls back to ilike for MVP.
    """
    # Attempt RPC-based full-text search
    try:
        params: dict = {
            "query_text": query,
            "user_id_param": user_id,
            "match_count": limit,
        }
        rpc_result = db.rpc("keyword_search_items", params).execute()
        rows = rpc_result.data or []
        return [
            {
                "item_id": row["id"],
                "content": row["content"],
                "sender": row.get("sender"),
                "item_timestamp": row.get("item_timestamp"),
                "source_id": row["source_id"],
                "source_type": row.get("source_type", "unknown"),
                "semantic_score": 0.0,
                "keyword_score": float(row.get("rank", 0.0)),
            }
            for row in rows
        ]
    except Exception:
        pass

    # Fallback: ilike search scoped to user
    try:
        query_lower = query.lower()
        q = (
            db.table("items")
            .select("id, content, sender, item_timestamp, source_id, sources!inner(type, user_id)")
            .eq("sources.user_id", user_id)
            .ilike("content", f"%{query_lower}%")
        )
        if source_type:
            q = q.eq("sources.type", source_type)
        result = q.limit(limit).execute()
        items = result.data or []

        scored = []
        for idx, item in enumerate(items):
            content_lower = item["content"].lower()
            occurrences = content_lower.count(query_lower)
            keyword_score = min(
                1.0,
                occurrences * 0.2 + (1.0 - idx / max(len(items), 1)) * 0.5,
            )
            scored.append(
                {
                    "item_id": item["id"],
                    "content": item["content"],
                    "sender": item.get("sender"),
                    "item_timestamp": item.get("item_timestamp"),
                    "source_id": item["source_id"],
                    "source_type": (
                        item["sources"]["type"]
                        if isinstance(item.get("sources"), dict)
                        else "unknown"
                    ),
                    "semantic_score": 0.0,
                    "keyword_score": keyword_score,
                }
            )
        return scored
    except Exception:
        return []


def _merge_results(
    semantic: list[dict],
    keyword: list[dict],
    w_sem: float,
    w_key: float,
) -> list[dict]:
    """Merge semantic and keyword results by item_id, compute hybrid score."""
    merged: dict[str, dict] = {}

    for item in semantic:
        iid = item["item_id"]
        merged[iid] = {**item, "hybrid_score": item["semantic_score"] * w_sem}

    for item in keyword:
        iid = item["item_id"]
        if iid in merged:
            merged[iid]["keyword_score"] = item["keyword_score"]
            merged[iid]["hybrid_score"] = (
                merged[iid]["semantic_score"] * w_sem + item["keyword_score"] * w_key
            )
        else:
            merged[iid] = {**item, "hybrid_score": item["keyword_score"] * w_key}

    return list(merged.values())
