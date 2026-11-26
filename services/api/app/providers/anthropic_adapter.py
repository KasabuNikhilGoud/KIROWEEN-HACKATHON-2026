from typing import Any

from app.providers.base import LLMProvider


class AnthropicAdapter(LLMProvider):
    """Anthropic provider adapter stub — completions only (no native embeddings)."""

    async def complete(self, messages: list[dict[str, Any]], **kwargs: Any) -> str:
        import anthropic

        client = anthropic.AsyncAnthropic()
        system = next((m["content"] for m in messages if m["role"] == "system"), "")
        user_messages = [m for m in messages if m["role"] != "system"]
        response = await client.messages.create(
            model=kwargs.get("model", "claude-3-5-sonnet-20241022"),
            max_tokens=kwargs.get("max_tokens", 2048),
            system=system,
            messages=user_messages,  # type: ignore[arg-type]
        )
        block = response.content[0]
        return block.text if hasattr(block, "text") else ""

    async def embed(self, text: str) -> list[float]:
        raise NotImplementedError("Anthropic does not provide an embeddings API")
