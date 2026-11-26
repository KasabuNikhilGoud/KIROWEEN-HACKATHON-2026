"""Tests for hybrid search and Ask Recall services."""

from __future__ import annotations

import os
import sys

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "services", "api"))

from unittest.mock import MagicMock, patch

from app.services.ask import ask_recall
from app.services.search import _merge_results, hybrid_search


# ---------------------------------------------------------------------------
# _merge_results unit tests
# ---------------------------------------------------------------------------


def test_merge_results_combines_scores() -> None:
    """hybrid_score = semantic_score * w_sem + keyword_score * w_key."""
    semantic = [
        {
            "item_id": "aaa",
            "content": "test",
            "sender": None,
            "item_timestamp": None,
            "source_id": "s1",
            "source_type": "text",
            "semantic_score": 0.8,
            "keyword_score": 0.0,
        }
    ]
    keyword = [
        {
            "item_id": "aaa",
            "content": "test",
            "sender": None,
            "item_timestamp": None,
            "source_id": "s1",
            "source_type": "text",
            "semantic_score": 0.0,
            "keyword_score": 0.6,
        }
    ]
    merged = _merge_results(semantic, keyword, 0.7, 0.3)
    assert len(merged) == 1
    assert abs(merged[0]["hybrid_score"] - (0.8 * 0.7 + 0.6 * 0.3)) < 0.001


def test_merge_results_deduplicates() -> None:
    """The same item_id from semantic and keyword should appear exactly once."""
    semantic = [
        {
            "item_id": "aaa",
            "content": "x",
            "sender": None,
            "item_timestamp": None,
            "source_id": "s1",
            "source_type": "text",
            "semantic_score": 0.9,
            "keyword_score": 0.0,
        }
    ]
    keyword = [
        {
            "item_id": "aaa",
            "content": "x",
            "sender": None,
            "item_timestamp": None,
            "source_id": "s1",
            "source_type": "text",
            "semantic_score": 0.0,
            "keyword_score": 0.5,
        }
    ]
    merged = _merge_results(semantic, keyword, 0.7, 0.3)
    assert len(merged) == 1


def test_merge_results_keyword_only_item() -> None:
    """An item appearing only in keyword gets semantic weight of zero."""
    semantic: list[dict] = []
    keyword = [
        {
            "item_id": "bbb",
            "content": "test",
            "sender": None,
            "item_timestamp": None,
            "source_id": "s2",
            "source_type": "text",
            "semantic_score": 0.0,
            "keyword_score": 0.4,
        }
    ]
    merged = _merge_results(semantic, keyword, 0.7, 0.3)
    assert len(merged) == 1
    assert abs(merged[0]["hybrid_score"] - 0.4 * 0.3) < 0.001


def test_merge_results_semantic_only_item() -> None:
    """An item appearing only in semantic gets keyword weight of zero."""
    semantic = [
        {
            "item_id": "ccc",
            "content": "semantic only",
            "sender": None,
            "item_timestamp": None,
            "source_id": "s3",
            "source_type": "text",
            "semantic_score": 0.75,
            "keyword_score": 0.0,
        }
    ]
    keyword: list[dict] = []
    merged = _merge_results(semantic, keyword, 0.7, 0.3)
    assert len(merged) == 1
    assert abs(merged[0]["hybrid_score"] - 0.75 * 0.7) < 0.001


def test_merge_results_multiple_items_sorted_externally() -> None:
    """_merge_results itself does not sort; caller sorts by hybrid_score."""
    semantic = [
        {
            "item_id": "id1",
            "content": "a",
            "sender": None,
            "item_timestamp": None,
            "source_id": "s1",
            "source_type": "text",
            "semantic_score": 0.9,
            "keyword_score": 0.0,
        },
        {
            "item_id": "id2",
            "content": "b",
            "sender": None,
            "item_timestamp": None,
            "source_id": "s1",
            "source_type": "text",
            "semantic_score": 0.3,
            "keyword_score": 0.0,
        },
    ]
    merged = _merge_results(semantic, [], 0.7, 0.3)
    assert len(merged) == 2
    scores = {r["item_id"]: r["hybrid_score"] for r in merged}
    assert scores["id1"] > scores["id2"]


# ---------------------------------------------------------------------------
# hybrid_search integration-style tests (mocked DB + provider)
# ---------------------------------------------------------------------------


def test_hybrid_search_returns_empty_on_empty_index() -> None:
    """hybrid_search returns [] when both sub-searches return nothing."""
    mock_provider = MagicMock()
    mock_provider.embed.return_value = [[0.1] * 1536]
    mock_db = MagicMock()

    with (
        patch("app.services.search._semantic_search", return_value=[]),
        patch("app.services.search._keyword_search", return_value=[]),
    ):
        results = hybrid_search(
            query="test query",
            user_id="user-1",
            db=mock_db,
            provider=mock_provider,
            embedding_model="text-embedding-3-small",
        )

    assert results == []


def test_hybrid_search_ranks_by_hybrid_score() -> None:
    """hybrid_search returns results sorted by hybrid_score descending."""
    mock_provider = MagicMock()
    mock_provider.embed.return_value = [[0.1] * 1536]
    mock_db = MagicMock()

    low_item = {
        "item_id": "low",
        "content": "less relevant",
        "sender": None,
        "item_timestamp": None,
        "source_id": "s1",
        "source_type": "text",
        "semantic_score": 0.3,
        "keyword_score": 0.0,
    }
    high_item = {
        "item_id": "high",
        "content": "very relevant",
        "sender": None,
        "item_timestamp": None,
        "source_id": "s1",
        "source_type": "text",
        "semantic_score": 0.9,
        "keyword_score": 0.0,
    }

    with (
        patch("app.services.search._semantic_search", return_value=[low_item, high_item]),
        patch("app.services.search._keyword_search", return_value=[]),
    ):
        results = hybrid_search(
            query="relevant",
            user_id="user-1",
            db=mock_db,
            provider=mock_provider,
            embedding_model="text-embedding-3-small",
        )

    assert results[0]["item_id"] == "high"
    assert results[1]["item_id"] == "low"


# ---------------------------------------------------------------------------
# ask_recall tests
# ---------------------------------------------------------------------------


def test_ask_recall_drops_hallucinated_citations() -> None:
    """ask_recall must drop citation IDs not in the retrieved chunk set."""
    mock_provider = MagicMock()
    mock_provider.embed.return_value = [[0.1] * 1536]

    real_item_id = "11111111-1111-1111-1111-111111111111"
    fake_item_id = "99999999-9999-9999-9999-999999999999"

    mock_provider.complete.return_value = (
        f"The internship was at [ITEM:{real_item_id}] and also [ITEM:{fake_item_id}]."
    )

    mock_db = MagicMock()

    with patch("app.services.ask.hybrid_search") as mock_search:
        mock_search.return_value = [
            {
                "item_id": real_item_id,
                "content": "Check this internship link: https://example.com/apply",
                "sender": "Alice",
                "item_timestamp": "2024-03-15T14:30:00",
                "source_id": "source-123",
                "source_type": "whatsapp_export",
                "semantic_score": 0.9,
                "keyword_score": 0.5,
                "hybrid_score": 0.78,
            }
        ]

        result = ask_recall(
            question="what was the internship link?",
            user_id="user-123",
            db=mock_db,
            provider=mock_provider,
            llm_model="gpt-4o",
            embedding_model="text-embedding-3-small",
        )

    citation_ids = {c["item_id"] for c in result["citations"]}
    assert real_item_id in citation_ids
    assert fake_item_id not in citation_ids, (
        f"Hallucinated citation {fake_item_id} should be dropped"
    )


def test_ask_recall_no_results_returns_not_found() -> None:
    """ask_recall returns a 'not found' message when no chunks are retrieved."""
    mock_provider = MagicMock()
    mock_provider.embed.return_value = [[0.1] * 1536]
    mock_db = MagicMock()

    with patch("app.services.ask.hybrid_search") as mock_search:
        mock_search.return_value = []

        result = ask_recall(
            question="what is the meaning of life?",
            user_id="user-123",
            db=mock_db,
            provider=mock_provider,
            llm_model="gpt-4o",
            embedding_model="text-embedding-3-small",
        )

    assert "not found" in result["answer"].lower()
    assert result["citations"] == []
    assert result["chunks_used"] == 0


def test_ask_recall_chunks_used_matches_retrieved() -> None:
    """chunks_used in the response equals the number of chunks retrieved."""
    mock_provider = MagicMock()
    mock_provider.embed.return_value = [[0.1] * 1536]

    item_id = "aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa"
    mock_provider.complete.return_value = f"Answer based on [ITEM:{item_id}]."
    mock_db = MagicMock()

    chunks = [
        {
            "item_id": item_id,
            "content": "Some content here.",
            "sender": "Bob",
            "item_timestamp": "2024-03-20T10:00:00",
            "source_id": "source-456",
            "source_type": "text",
            "semantic_score": 0.8,
            "keyword_score": 0.4,
            "hybrid_score": 0.68,
        }
    ]

    with patch("app.services.ask.hybrid_search", return_value=chunks):
        result = ask_recall(
            question="what is the content?",
            user_id="user-123",
            db=mock_db,
            provider=mock_provider,
            llm_model="gpt-4o",
            embedding_model="text-embedding-3-small",
        )

    assert result["chunks_used"] == 1


def test_ask_recall_numbered_citations_in_answer() -> None:
    """[ITEM:uuid] references in the LLM answer are replaced with [1], [2], etc."""
    mock_provider = MagicMock()
    mock_provider.embed.return_value = [[0.1] * 1536]

    item_id = "bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb"
    mock_provider.complete.return_value = f"The answer is here [ITEM:{item_id}]."
    mock_db = MagicMock()

    with patch(
        "app.services.ask.hybrid_search",
        return_value=[
            {
                "item_id": item_id,
                "content": "The answer.",
                "sender": None,
                "item_timestamp": None,
                "source_id": "s1",
                "source_type": "text",
                "semantic_score": 0.9,
                "keyword_score": 0.0,
                "hybrid_score": 0.63,
            }
        ],
    ):
        result = ask_recall(
            question="what is the answer?",
            user_id="user-123",
            db=mock_db,
            provider=mock_provider,
            llm_model="gpt-4o",
            embedding_model="text-embedding-3-small",
        )

    assert "[1]" in result["answer"]
    assert item_id not in result["answer"]
