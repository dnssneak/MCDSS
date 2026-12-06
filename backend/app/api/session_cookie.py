"""Starts and ends sessions. Page scripts cannot read the refresh token's cookie."""

from fastapi import Response
from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.core.tokens import LIFETIMES, TokenType, create_token
from app.models import AppUser
from app.schemas.auth import SessionOut
from app.schemas.user import UserOut
from app.services.access_service import get_allowed_actions

COOKIE_NAME = "refresh_token"
COOKIE_PATH = "/api/auth"


def start_session(
    response: Response, session: Session, user: AppUser, show_approval_notice: bool = False
) -> SessionOut:
    response.set_cookie(
        COOKIE_NAME,
        create_token(user, TokenType.REFRESH),
        max_age=int(LIFETIMES[TokenType.REFRESH].total_seconds()),
        path=COOKIE_PATH,
        secure=get_settings().uses_https,
        httponly=True,
        samesite="strict",
    )
    permissions = get_allowed_actions(session, user.user_id)
    return SessionOut(
        access_token=create_token(user, TokenType.ACCESS),
        user=UserOut.from_user(user, permissions),
        show_approval_notice=show_approval_notice,
    )


def end_session(response: Response) -> None:
    response.delete_cookie(
        COOKIE_NAME,
        path=COOKIE_PATH,
        secure=get_settings().uses_https,
        httponly=True,
        samesite="strict",
    )
