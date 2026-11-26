from __future__ import annotations

from typing import Any


def get_provider(provider_name: str | None = None) -> Any:
    """Return the LLM provider adapter for the given provider name.

    If *provider_name* is omitted the value of the ``LLM_PROVIDER`` environment
    variable (via ``settings.llm_provider``) is used.
    """
    if provider_name is None:
        from app.config import settings

        provider_name = settings.llm_provider

    if provider_name == "openai":
        from app.providers.openai_adapter import OpenAIAdapter

        return OpenAIAdapter()
    if provider_name == "anthropic":
        from app.providers.anthropic_adapter import AnthropicAdapter

        return AnthropicAdapter()
    raise ValueError(f"Unknown LLM provider: {provider_name}")
