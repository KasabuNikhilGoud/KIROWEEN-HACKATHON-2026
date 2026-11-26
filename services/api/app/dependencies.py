from functools import lru_cache
from typing import Any

from app.config import settings


@lru_cache(maxsize=1)
def _get_cached_db_client() -> Any:
    """Create and cache a single Supabase client for the process lifetime."""
    from supabase import create_client  # type: ignore[import-untyped]

    return create_client(settings.supabase_url, settings.supabase_service_key)


def get_db_client() -> Any:
    """Return the shared Supabase client (cached; one HTTP session per process)."""
    return _get_cached_db_client()


def get_llm_provider() -> Any:
    """Return the configured LLM provider adapter."""
    from app.providers import get_provider

    return get_provider(settings.llm_provider)