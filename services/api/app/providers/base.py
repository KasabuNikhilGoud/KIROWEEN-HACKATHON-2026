from __future__ import annotations

from abc import ABC, abstractmethod
from typing import Any


class LLMProvider(ABC):
    """Abstract base for all LLM provider adapters."""

    @abstractmethod
    def complete(self, messages: list[dict[str, Any]], model: str, **kwargs: Any) -> str:
        """Return a completion string given a list of chat messages."""
        ...

    @abstractmethod
    def embed(self, texts: list[str], model: str) -> list[list[float]]:
        """Return embedding vectors for a list of texts."""
        ...
