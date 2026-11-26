from __future__ import annotations

import re
from dataclasses import dataclass
from datetime import datetime


class ParseError(Exception):
    """Raised when a WhatsApp export cannot be parsed."""

    def __init__(self, detail: str) -> None:
        super().__init__(detail)
        self.detail = detail


@dataclass
class ParsedMessage:
    """A single message parsed from a WhatsApp export."""

    sender: str | None
    timestamp: datetime | None
    content: str
    is_media: bool
    media_type: str | None
    is_system: bool


# Matches the opening bracket timestamp in several WhatsApp export variants:
#   [dd/mm/yy, hh:mm:ss]
#   [d/m/yyyy, hh:mm:ss]
#   [dd/mm/yyyy, hh:mm:ss]
_TIMESTAMP_RE = re.compile(
    r"^\[(\d{1,2}/\d{1,2}/\d{2,4}),\s*(\d{1,2}:\d{2}(?::\d{2})?)\]\s*"
)

# Matches " Sender: " after the timestamp.
# Known limitation: if a sender's display name contains a colon (some locales
# or group names do), _SENDER_RE will split on the first colon and truncate the
# sender name, shifting the remainder into content. This is a silent data
# skew, not a parse error. Fixing it requires the full WhatsApp format spec,
# which is undocumented; for MVP this edge case is accepted.
_SENDER_RE = re.compile(r"^([^:]+):\s*(.*)")

# Media placeholder patterns
_MEDIA_OMITTED_RE = re.compile(r"<Media omitted>|<image omitted>", re.IGNORECASE)
_MEDIA_ATTACHED_RE = re.compile(r"<attached:\s*(.+?)>", re.IGNORECASE)


def _parse_timestamp(date_str: str, time_str: str) -> datetime | None:
    """Parse WhatsApp date/time strings into a datetime object."""
    day_s, month_s, year_s = date_str.split("/")
    day, month, year = int(day_s), int(month_s), int(year_s)
    # Two-digit years: 24 -> 2024
    if year < 100:
        year += 2000

    time_parts = time_str.split(":")
    hour = int(time_parts[0])
    minute = int(time_parts[1])
    second = int(time_parts[2]) if len(time_parts) == 3 else 0

    try:
        return datetime(year, month, day, hour, minute, second)
    except ValueError:
        return None


def _classify_content(content: str) -> tuple[bool, str | None]:
    """Return (is_media, media_type) for a message content string."""
    attached = _MEDIA_ATTACHED_RE.search(content)
    if attached:
        return True, attached.group(1).strip()
    if _MEDIA_OMITTED_RE.search(content):
        return True, None
    return False, None


def parse_export(text: str) -> list[ParsedMessage]:
    """Parse a WhatsApp chat export string into a list of :class:`ParsedMessage`.

    Raises :class:`ParseError` for empty input or input with no recognisable
    WhatsApp-format lines.
    """
    if not text or not text.strip():
        raise ParseError(detail="Export text is empty")

    lines = text.splitlines()
    messages: list[ParsedMessage] = []
    current: ParsedMessage | None = None

    for line in lines:
        ts_match = _TIMESTAMP_RE.match(line)
        if ts_match:
            # Save the previous message before starting a new one
            if current is not None:
                messages.append(current)

            remainder = line[ts_match.end():]
            timestamp = _parse_timestamp(ts_match.group(1), ts_match.group(2))

            sender_match = _SENDER_RE.match(remainder)
            if sender_match:
                sender = sender_match.group(1).strip()
                content = sender_match.group(2)
                is_media, media_type = _classify_content(content)
                current = ParsedMessage(
                    sender=sender,
                    timestamp=timestamp,
                    content=content,
                    is_media=is_media,
                    media_type=media_type,
                    is_system=False,
                )
            else:
                # System message: timestamp present but no "Sender: " pattern
                current = ParsedMessage(
                    sender=None,
                    timestamp=timestamp,
                    content=remainder.strip(),
                    is_media=False,
                    media_type=None,
                    is_system=True,
                )
        else:
            # Continuation line (no leading "[")
            if current is not None:
                current.content = current.content + "\n" + line
            else:
                # Lines before the first timestamp (e.g. "Messages and calls are
                # end-to-end encrypted…") are treated as system messages.
                stripped = line.strip()
                if stripped:
                    current = ParsedMessage(
                        sender=None,
                        timestamp=None,
                        content=stripped,
                        is_media=False,
                        media_type=None,
                        is_system=True,
                    )

    # Flush the last message
    if current is not None:
        messages.append(current)

    if not messages:
        raise ParseError(detail="No recognisable WhatsApp messages found in export")

    # Reject input that has no timestamp-based messages at all (pure garbage)
    has_timestamped = any(m.timestamp is not None for m in messages)
    if not has_timestamped:
        raise ParseError(detail="No recognisable WhatsApp messages found in export")

    return messages
