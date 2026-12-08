"""Password reset by email and password changes (SFR-003, recoverAccount() in figure 5.4.1)."""

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.core.errors import AppError
from app.core.security import hash_password, verify_password
from app.core.tokens import TokenType, create_token, matches_password, read_user_id
from app.models import AppUser

SAME_PASSWORD = "Choose a new password that is different from your current one."


def create_reset_link(session: Session, email: str) -> tuple[str, str] | None:
    """Returns the user's name and the link, or None if no account uses this email."""
    user = session.scalar(select(AppUser).where(AppUser.email == email))
    if user is None:
        return None
    # After "#", the token is not sent to web servers, so it stays out of their logs.
    token = create_token(user, TokenType.RESET)
    return user.full_name, f"{get_settings().frontend_origin}/reset-password#{token}"


def get_reset_user(session: Session, token: str, lock: bool = False) -> AppUser:
    user_id = read_user_id(token, TokenType.RESET)
    user = session.get(AppUser, user_id, with_for_update=lock) if user_id else None
    if user is None or not matches_password(token, user):
        raise AppError(
            400,
            "RESET_LINK_INVALID",
            "Reset links work for 30 minutes and only once. Ask for a new one to continue.",
        )
    return user


def reset_password(session: Session, token: str, new_password: str) -> None:
    # The lock stops the same link from being used twice at the same moment.
    user = get_reset_user(session, token, lock=True)
    user.password_hash = hash_password(new_password)
    session.commit()


def change_password(session: Session, user: AppUser, current: str, new: str) -> None:
    if not verify_password(current, user.password_hash):
        raise AppError(400, "WRONG_PASSWORD", "The current password is not correct.")
    # DECISIONS.md, 9 Dec 2026. Must match ChangePasswordCard.jsx.
    if verify_password(new, user.password_hash):
        raise AppError(400, "SAME_PASSWORD", SAME_PASSWORD, fields={"new_password": SAME_PASSWORD})
    user.password_hash = hash_password(new)
    session.commit()
