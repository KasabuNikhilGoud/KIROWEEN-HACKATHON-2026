from abc import ABC, abstractmethod
from typing import Any


class LLMProvider(ABC):
    """Abstract base for all LLM provider adapters."""

    @abstractmethod
    async def complete(self, messages: list[dict[str, Any]], **kwargs: Any) -> str:
        """Return a completion string given a list of chat messages."""
        ...

    @abstractmethod
    async def embed(self, text: str) -> list[float]:
        """Return an embedding vector for the given text."""
        ...
