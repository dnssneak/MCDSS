"""Dates saved in AppUser.status_reason, because the ERD has no columns for them (DECISIONS.md)."""

from datetime import UTC, datetime

from app.models import AccountStatus, AppUser


def _format_now() -> str:
    return datetime.now(UTC).isoformat(timespec="seconds")


def format_sent_at() -> str:
    """A pending request holds the time it was sent. As UTC text, these sort by time."""
    return _format_now()


def get_sent_at(user: AppUser) -> datetime | None:
    if user.account_status != AccountStatus.PENDING or not user.status_reason:
        return None
    return datetime.fromisoformat(user.status_reason)


def format_suspension(reason: str) -> str:
    """A suspended account holds "<UTC date and time>: reason"."""
    return f"{_format_now()}: {reason}"


def get_suspension(user: AppUser) -> tuple[datetime, str]:
    # The time has colons too, but none of them is followed by a space.
    suspended_at, _, reason = user.status_reason.partition(": ")
    return datetime.fromisoformat(suspended_at), reason
