from __future__ import annotations

from app.providers.base import LLMProvider


def chunk_text(
    text: str, max_words: int = 500, overlap_words: int = 50
) -> list[str]:
    """Split *text* into overlapping chunks by word count.

    For texts shorter than *max_words* words the original text is returned
    as a single-element list.  Consecutive chunks share *overlap_words* words
    at their boundaries to preserve context across chunk boundaries.
    """
    words = text.split()
    if len(words) <= max_words:
        return [text]

    chunks: list[str] = []
    start = 0
    while start < len(words):
        end = start + max_words
        chunk = " ".join(words[start:end])
        chunks.append(chunk)
        start += max_words - overlap_words
    return chunks


def embed_texts(
    texts: list[str], provider: LLMProvider, model: str
) -> list[list[float]]:
    """Embed a list of text strings via the provider adapter.

    Never imports any LLM SDK directly — all calls go through *provider*.
    Returns an empty list when *texts* is empty.
    """
    if not texts:
        return []
    return provider.embed(texts, model=model)
