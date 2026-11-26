from typing import Any


def get_provider(provider_name: str) -> Any:
    """Return the LLM provider adapter for the given provider name."""
    if provider_name == "openai":
        from app.providers.openai_adapter import OpenAIAdapter

        return OpenAIAdapter()
    if provider_name == "anthropic":
        from app.providers.anthropic_adapter import AnthropicAdapter

        return AnthropicAdapter()
    raise ValueError(f"Unknown LLM provider: {provider_name}")
