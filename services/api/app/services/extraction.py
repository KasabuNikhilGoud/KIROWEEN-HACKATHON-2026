from __future__ import annotations

import json
import logging
import re
from dataclasses import dataclass, field
from typing import Any

from app.providers.base import LLMProvider

logger = logging.getLogger(__name__)

_VALID_ENTITY_TYPES = frozenset(
    {"person", "org", "link", "topic", "task", "deadline", "decision"}
)
_VALID_ACTION_TYPES = frozenset({"reminder", "tag", "follow-up"})

_EXTRACTION_PROMPT = """\
Extract structured information from the following message content.
Return a JSON object with this exact schema:
{
  "entities": [{"entity_type": "person|org|link|topic|task|deadline|decision", "value": "...", "confidence": 0.0-1.0}],
  "summary": "1-2 sentence summary",
  "suggested_actions": [{"suggestion_type": "reminder|tag|follow-up", "payload": {"description": "...", "deadline": "ISO date or null"}}]
}
Only include suggested_actions when there is a clear task, deadline, or follow-up needed.
Respond with valid JSON only, no markdown.

Content:
"""


@dataclass
class ExtractedEntity:
    entity_type: str  # person|org|link|topic|task|deadline|decision
    value: str
    confidence: float


@dataclass
class SuggestedAction:
    suggestion_type: str  # reminder|tag|follow-up
    payload: dict[str, Any] = field(default_factory=dict)


@dataclass
class ExtractionResult:
    entities: list[ExtractedEntity]
    summary: str
    suggested_actions: list[SuggestedAction]


def _parse_llm_response(response: str) -> dict[str, Any]:
    """Parse a JSON response from the LLM, handling markdown code fences."""
    try:
        return json.loads(response)
    except json.JSONDecodeError:
        match = re.search(r"\{.*\}", response, re.DOTALL)
        if match:
            return json.loads(match.group())
        raise


def extract_entities(
    content: str, provider: LLMProvider, model: str
) -> ExtractionResult:
    """Extract entities and suggested actions from *content* via the LLM adapter.

    Never imports any LLM SDK directly — all calls go through *provider*.
    """
    prompt = _EXTRACTION_PROMPT + content
    try:
        response = provider.complete([{"role": "user", "content": prompt}], model=model)
        data = _parse_llm_response(response)
    except Exception as exc:
        logger.warning("LLM extraction failed: %s", exc)
        return ExtractionResult(entities=[], summary="", suggested_actions=[])

    # Normalize entities
    entities: list[ExtractedEntity] = []
    for e in data.get("entities", []):
        if e.get("entity_type") in _VALID_ENTITY_TYPES:
            entities.append(
                ExtractedEntity(
                    entity_type=e["entity_type"],
                    value=str(e.get("value", "")),
                    confidence=float(e.get("confidence", 0.8)),
                )
            )

    # Normalize suggested actions
    actions: list[SuggestedAction] = []
    for a in data.get("suggested_actions", []):
        if a.get("suggestion_type") in _VALID_ACTION_TYPES:
            actions.append(
                SuggestedAction(
                    suggestion_type=a["suggestion_type"],
                    payload=a.get("payload", {}),
                )
            )

    return ExtractionResult(
        entities=entities,
        summary=str(data.get("summary", "")),
        suggested_actions=actions,
    )
