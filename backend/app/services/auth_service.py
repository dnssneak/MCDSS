"""Signing in and session checks (UC-01, figure 5.4.1). Sign-ins are not logged (DECISIONS.md)."""

from datetime import date

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.errors import AppError
from app.core.security import DUMMY_HASH, verify_password
from app.core.tokens import TokenType, matches_password, read_user_id
from app.models import AccountStatus, AppUser
from app.services.access_service import check_permission


def login(session: Session, email: str, password: str) -> AppUser:
    user = session.scalar(select(AppUser).where(AppUser.email == email))
    password_ok = verify_password(password, user.password_hash if user else DUMMY_HASH)
    if user is None or not password_ok:
        raise AppError(
            401, "INVALID_CREDENTIALS", "Check both and try again, or reset your password."
        )
    # Only someone who knows the password learns the account's status.
    _require_approved(user)
    if not check_permission(session, user.user_id, "ACCESS_DASHBOARD"):
        raise AppError(403, "ACCESS_DENIED", "You do not have access to MCDSS.")
    return user


def get_session_user(session: Session, token: str | None, token_type: TokenType) -> AppUser:
    """Reads the account every time, so suspending it ends its sessions at once."""
    user_id = read_user_id(token, token_type) if token else None
    user = session.get(AppUser, user_id) if user_id else None
    if user is None or not matches_password(token, user):
        raise AppError(401, "SESSION_ENDED", "Sign in again to continue.")
    _require_approved(user, status_code=401)
    return user


def _require_approved(user: AppUser, status_code: int = 403) -> None:
    if user.account_status == AccountStatus.PENDING:
        raise AppError(
            status_code,
            "ACCOUNT_PENDING",
            "The Head Radiologist has not reviewed your request yet. "
            "You will receive an email when it is approved.",
        )
    if user.account_status == AccountStatus.REJECTED:
        raise AppError(
            status_code,
            "ACCOUNT_REJECTED",
            f"Reason given: {_sentence(user.status_reason)} "
            "Contact the radiology department for help.",
        )
    if user.account_status == AccountStatus.SUSPENDED:
        # Saved as "YYYY-MM-DD: reason", because the ERD has no date column (DECISIONS.md).
        suspended_on, _, reason = user.status_reason.partition(": ")
        day = date.fromisoformat(suspended_on)
        raise AppError(
            status_code,
            "ACCOUNT_SUSPENDED",
            f"The Head Radiologist suspended this account on {day.day} {day:%b %Y}. "
            f"Reason given: {_sentence(reason)} Contact them to restore access.",
        )


def _sentence(text: str) -> str:
    return text if text.endswith((".", "!", "?")) else f"{text}."
