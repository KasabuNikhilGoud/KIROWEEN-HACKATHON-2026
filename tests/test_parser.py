"""Tests for the WhatsApp export parser."""
from __future__ import annotations

import sys
import os

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "services", "api"))

import pytest

from app.parser.whatsapp import ParseError, parse_export

# ---------------------------------------------------------------------------
# Fixtures
# ---------------------------------------------------------------------------

CHAT_1TO1 = """\
[15/03/24, 14:30:45] Alice: Hey Bob, check this out!
[15/03/24, 14:31:02] Bob: Sure, what is it?
[15/03/24, 14:31:15] Alice: https://internship.example.com/apply
"""

CHAT_GROUP = """\
[20/06/24, 09:00:00] Alice: Good morning everyone!
[20/06/24, 09:01:00] Bob: Morning!
[20/06/24, 09:01:30] Charlie: Hey team
"""

CHAT_MULTILINE = """\
[22/07/24, 11:00:00] Alice: This is line one.
This is line two of the same message.
And this is line three.
[22/07/24, 11:05:00] Bob: Got it.
"""

CHAT_MEDIA = """\
[01/08/24, 10:00:00] Alice: <Media omitted>
[01/08/24, 10:01:00] Bob: <attached: document.pdf>
[01/08/24, 10:02:00] Alice: Check this image: <image omitted>
"""

CHAT_SYSTEM = """\
Messages and calls are end-to-end encrypted. No one outside of this chat, not even WhatsApp, can read or listen to them.
[01/01/24, 12:00:00] Alice: Hello
"""

# ---------------------------------------------------------------------------
# Tests
# ---------------------------------------------------------------------------


def test_parse_1to1_chat() -> None:
    messages = parse_export(CHAT_1TO1)
    # Filter out any system messages
    user_msgs = [m for m in messages if not m.is_system]
    assert len(user_msgs) == 3

    assert user_msgs[0].sender == "Alice"
    assert user_msgs[0].content == "Hey Bob, check this out!"
    assert user_msgs[0].timestamp is not None
    assert user_msgs[0].timestamp.day == 15
    assert user_msgs[0].timestamp.month == 3
    assert user_msgs[0].timestamp.year == 2024

    assert user_msgs[1].sender == "Bob"
    assert user_msgs[1].content == "Sure, what is it?"

    assert user_msgs[2].sender == "Alice"
    assert "internship.example.com" in user_msgs[2].content


def test_parse_group_chat() -> None:
    messages = parse_export(CHAT_GROUP)
    user_msgs = [m for m in messages if not m.is_system]
    assert len(user_msgs) == 3
    senders = {m.sender for m in user_msgs}
    assert senders == {"Alice", "Bob", "Charlie"}


def test_parse_multiline() -> None:
    messages = parse_export(CHAT_MULTILINE)
    user_msgs = [m for m in messages if not m.is_system]
    # First message should contain all three lines
    first = user_msgs[0]
    assert first.sender == "Alice"
    assert "line one" in first.content
    assert "line two" in first.content
    assert "line three" in first.content

    # Second message is Bob's separate message
    second = user_msgs[1]
    assert second.sender == "Bob"
    assert "Got it" in second.content


def test_parse_media() -> None:
    messages = parse_export(CHAT_MEDIA)
    user_msgs = [m for m in messages if not m.is_system]
    assert len(user_msgs) == 3

    # All three are media
    assert all(m.is_media for m in user_msgs)

    # First: "<Media omitted>" — no specific media_type
    assert user_msgs[0].media_type is None

    # Second: "<attached: document.pdf>" — media_type contains the filename
    assert user_msgs[1].media_type is not None
    assert "document.pdf" in user_msgs[1].media_type

    # Third: "<image omitted>" in longer content — still detected as media
    assert user_msgs[2].is_media is True


def test_parse_system_message() -> None:
    messages = parse_export(CHAT_SYSTEM)

    # System line should be parsed but marked is_system=True (or skipped)
    # Alice's message must be present and correctly parsed
    alice_msgs = [m for m in messages if m.sender == "Alice"]
    assert len(alice_msgs) == 1
    assert alice_msgs[0].content == "Hello"
    assert alice_msgs[0].is_system is False

    # Either the system line is absent or is marked is_system=True
    system_msgs = [m for m in messages if m.is_system]
    for sm in system_msgs:
        assert "encrypted" in sm.content.lower() or sm.sender is None


def test_parse_error_empty() -> None:
    with pytest.raises(ParseError):
        parse_export("")


def test_parse_error_garbage() -> None:
    with pytest.raises(ParseError):
        parse_export("asdfghjkl random text without any whatsapp format")
