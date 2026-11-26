from typing import Any

from app.config import settings
from app.providers.base import LLMProvider


class OpenAIAdapter(LLMProvider):
    """OpenAI provider adapter for chat completion and embeddings."""

    def __init__(self) -> None:
        from openai import AsyncOpenAI

        self._client = AsyncOpenAI(api_key=settings.openai_api_key)

    async def complete(self, messages: list[dict[str, Any]], **kwargs: Any) -> str:
        response = await self._client.chat.completions.create(
            model=kwargs.get("model", settings.llm_model),
            messages=messages,  # type: ignore[arg-type]
        )
        content = response.choices[0].message.content
        return content or ""

    async def embed(self, text: str) -> list[float]:
        response = await self._client.embeddings.create(
            model=settings.embedding_model,
            input=text,
        )
        return response.data[0].embedding
