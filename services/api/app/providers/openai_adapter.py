from __future__ import annotations

from typing import Any

from app.config import settings
from app.providers.base import LLMProvider


class OpenAIAdapter(LLMProvider):
    """OpenAI provider adapter for chat completion and embeddings."""

    def __init__(self) -> None:
        from openai import OpenAI

        self._client = OpenAI(api_key=settings.openai_api_key)

    def complete(self, messages: list[dict[str, Any]], model: str, **kwargs: Any) -> str:
        response = self._client.chat.completions.create(
            model=model,
            messages=messages,  # type: ignore[arg-type]
            **kwargs,
        )
        content = response.choices[0].message.content
        return content or ""

    def embed(self, texts: list[str], model: str) -> list[list[float]]:
        response = self._client.embeddings.create(
            model=model,
            input=texts,
        )
        return [item.embedding for item in response.data]
