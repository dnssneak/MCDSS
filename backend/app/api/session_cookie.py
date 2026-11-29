"""Starts and ends sessions. Page scripts cannot read the refresh token's cookie."""

from fastapi import Response

from app.core.config import get_settings
from app.core.tokens import LIFETIMES, TokenType, create_token
from app.models import AppUser
from app.schemas.auth import SessionOut
from app.schemas.user import UserOut

COOKIE_NAME = "refresh_token"
COOKIE_PATH = "/auth"


def start_session(response: Response, user: AppUser) -> SessionOut:
    response.set_cookie(
        COOKIE_NAME,
        create_token(user, TokenType.REFRESH),
        max_age=int(LIFETIMES[TokenType.REFRESH].total_seconds()),
        path=COOKIE_PATH,
        secure=get_settings().uses_https,
        httponly=True,
        samesite="strict",
    )
    return SessionOut(
        access_token=create_token(user, TokenType.ACCESS), user=UserOut.model_validate(user)
    )


def end_session(response: Response) -> None:
    response.delete_cookie(
        COOKIE_NAME,
        path=COOKIE_PATH,
        secure=get_settings().uses_https,
        httponly=True,
        samesite="strict",
    )
