from typing import Any

from fastapi import Depends

from app.config import settings


def get_db_client() -> Any:
    """Return a Supabase client scoped to service role."""
    from supabase import Client, create_client  # type: ignore[import-untyped]

    return create_client(settings.supabase_url, settings.supabase_service_key)


def get_llm_provider() -> Any:
    """Return the configured LLM provider adapter."""
    from app.providers import get_provider

    return get_provider(settings.llm_provider)
