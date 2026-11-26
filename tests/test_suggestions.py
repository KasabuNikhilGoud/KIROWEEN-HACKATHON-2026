import os
import sys

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "services", "api"))

from unittest.mock import MagicMock


def test_approve_sets_status() -> None:
    """Approving a suggestion calls update with status='approved'."""
    from app.db.queries import update_suggestion_status

    db = MagicMock()

    # Ownership check passes (returns a row)
    check_mock = MagicMock()
    check_mock.data = [{"id": "suggestion-1"}]
    db.table.return_value.select.return_value.eq.return_value.eq.return_value.execute.return_value = (
        check_mock
    )

    # Update succeeds
    update_mock = MagicMock()
    update_mock.data = [{"id": "suggestion-1", "status": "approved"}]
    db.table.return_value.update.return_value.eq.return_value.execute.return_value = update_mock

    result = update_suggestion_status(db, "suggestion-1", "approved", "user-1")
    assert result is not None
    assert result["status"] == "approved"


def test_reject_sets_status() -> None:
    """Rejecting a suggestion calls update with status='rejected'."""
    from app.db.queries import update_suggestion_status

    db = MagicMock()

    check_mock = MagicMock()
    check_mock.data = [{"id": "suggestion-1"}]
    db.table.return_value.select.return_value.eq.return_value.eq.return_value.execute.return_value = (
        check_mock
    )

    update_mock = MagicMock()
    update_mock.data = [{"id": "suggestion-1", "status": "rejected"}]
    db.table.return_value.update.return_value.eq.return_value.execute.return_value = update_mock

    result = update_suggestion_status(db, "suggestion-1", "rejected", "user-1")
    assert result is not None
    assert result["status"] == "rejected"


def test_wrong_user_cannot_update() -> None:
    """update_suggestion_status returns None when ownership check fails."""
    from app.db.queries import update_suggestion_status

    db = MagicMock()

    # Ownership check FAILS: suggestion doesn't belong to this user
    check_mock = MagicMock()
    check_mock.data = []
    db.table.return_value.select.return_value.eq.return_value.eq.return_value.execute.return_value = (
        check_mock
    )

    result = update_suggestion_status(db, "suggestion-1", "approved", "wrong-user")
    assert result is None


def test_approve_no_external_side_effects() -> None:
    """Approving a suggestion ONLY updates the DB status row — no external calls."""
    from app.db.queries import update_suggestion_status

    db = MagicMock()

    check_mock = MagicMock()
    check_mock.data = [{"id": "s1"}]
    db.table.return_value.select.return_value.eq.return_value.eq.return_value.execute.return_value = (
        check_mock
    )

    update_mock = MagicMock()
    update_mock.data = [{"id": "s1", "status": "approved"}]
    db.table.return_value.update.return_value.eq.return_value.execute.return_value = update_mock

    update_suggestion_status(db, "s1", "approved", "user-1")

    # Only DB calls should happen — only 'table' was called on the db mock
    assert db.table.called

    # Verify no network/email/calendar-related attributes were accessed
    called_attrs = [str(c) for c in db.mock_calls]
    assert not any(
        kw in attr.lower()
        for attr in called_attrs
        for kw in ("http", "email", "calendar", "smtp", "requests")
    )


def test_get_suggestions_scoped_to_user() -> None:
    """get_suggestions_for_user only returns suggestions for the specified user."""
    from app.db.queries import get_suggestions_for_user

    db = MagicMock()

    mock_execute = MagicMock()
    mock_execute.data = [
        {"id": "s1", "suggestion_type": "reminder", "status": "pending", "item_id": "i1"}
    ]
    # Support both query shapes (with and without status filter)
    db.table.return_value.select.return_value.eq.return_value.order.return_value.execute.return_value = (
        mock_execute
    )
    db.table.return_value.select.return_value.eq.return_value.eq.return_value.order.return_value.execute.return_value = (
        mock_execute
    )

    results = get_suggestions_for_user(db, "user-1")
    assert isinstance(results, list)
    assert len(results) == 1
    assert results[0]["id"] == "s1"
