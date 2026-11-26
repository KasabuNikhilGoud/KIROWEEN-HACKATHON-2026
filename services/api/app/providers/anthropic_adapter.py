from __future__ import annotations

from typing import Any

from app.providers.base import LLMProvider


class AnthropicAdapter(LLMProvider):
    """Anthropic provider adapter stub — completions only (no native embeddings)."""

    def complete(self, messages: list[dict[str, Any]], model: str, **kwargs: Any) -> str:
        import anthropic

        client = anthropic.Anthropic()
        system = next((m["content"] for m in messages if m["role"] == "system"), "")
        user_messages = [m for m in messages if m["role"] != "system"]
        response = client.messages.create(
            model=model,
            max_tokens=kwargs.get("max_tokens", 2048),
            system=system,
            messages=user_messages,  # type: ignore[arg-type]
        )
        block = response.content[0]
        return block.text if hasattr(block, "text") else ""  # type: ignore[attr-defined]

    def embed(self, texts: list[str], model: str) -> list[list[float]]:
        raise NotImplementedError("Anthropic does not provide an embeddings API")
