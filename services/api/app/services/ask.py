"""Ask Recall: grounded Q&A with hallucination-guarded citations."""

from __future__ import annotations

import re

from app.providers.base import LLMProvider
from app.services.search import hybrid_search
from supabase import Client  # type: ignore[import-untyped]

# UUID pattern used to extract [ITEM:uuid] references from LLM output.
# re.IGNORECASE handles uppercase UUIDs that GPT-4o occasionally returns.
_ITEM_REF_RE = re.compile(
    r"\[ITEM:([a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12})\]",
    re.IGNORECASE,
)

_NOT_FOUND_MSG = "not found in your captured information"


def ask_recall(
    question: str,
    user_id: str,
    db: Client,
    provider: LLMProvider,
    llm_model: str,
    embedding_model: str,
    top_k: int = 10,
) -> dict:
    """Ask Recall: retrieve top-k chunks, generate a cited answer.

    Returns a dict with keys: answer (str), citations (list[dict]),
    chunks_used (int).

    Every citation is validated against the retrieved chunk set so the LLM
    cannot hallucinate sources.
    """
    # Retrieve the most relevant chunks
    chunks = hybrid_search(
        question,
        user_id,
        db,
        provider,
        embedding_model,
        limit=top_k,
    )

    if not chunks:
        return {
            "answer": _NOT_FOUND_MSG,
            "citations": [],
            "chunks_used": 0,
        }

    # Build a context block where each chunk is prefixed with its item ID
    context_parts: list[str] = []
    chunk_id_set: set[str] = {c["item_id"] for c in chunks}

    for chunk in chunks:
        sender_info = f" (from {chunk['sender']})" if chunk.get("sender") else ""
        date_info = f" on {chunk['item_timestamp']}" if chunk.get("item_timestamp") else ""
        context_parts.append(
            f"[ITEM:{chunk['item_id']}]{sender_info}{date_info}: {chunk['content']}"
        )

    context = "\n\n".join(context_parts)

    prompt = (
        "You are Recall OS, a personal information retrieval assistant.\n"
        "Answer the user's question using ONLY the context chunks provided below.\n"
        "When referencing information, cite the item using the format [ITEM:uuid] "
        "where uuid is the item ID shown at the start of each chunk.\n"
        "If the answer cannot be found in the provided context, respond exactly with: "
        f"{_NOT_FOUND_MSG}\n\n"
        f"Context:\n{context}\n\n"
        f"Question: {question}\n\n"
        "Answer (cite item IDs inline using [ITEM:uuid] format):"
    )

    response = provider.complete([{"role": "user", "content": prompt}], model=llm_model)

    # Extract cited IDs and apply hallucination guard.
    # Normalize to lowercase so uppercase UUIDs from the LLM are still matched
    # against the (always lowercase) chunk_id_set from the DB.
    cited_ids: set[str] = {uid.lower() for uid in _ITEM_REF_RE.findall(response)}
    valid_cited_ids: set[str] = cited_ids & chunk_id_set

    # Build citation objects, keeping only validated IDs
    citations: list[dict] = []
    for chunk in chunks:
        if chunk["item_id"] in valid_cited_ids:
            content = chunk["content"]
            snippet = content[:200] + "..." if len(content) > 200 else content
            citations.append(
                {
                    "item_id": chunk["item_id"],
                    "content": snippet,
                    "sender": chunk.get("sender"),
                    "item_timestamp": chunk.get("item_timestamp"),
                    "source_id": chunk.get("source_id"),
                }
            )

    # Replace [ITEM:uuid] with readable numbered references in the answer
    answer = response
    for idx, cit in enumerate(citations, 1):
        answer = answer.replace(f"[ITEM:{cit['item_id']}]", f"[{idx}]")

    return {
        "answer": answer,
        "citations": citations,
        "chunks_used": len(chunks),
    }
