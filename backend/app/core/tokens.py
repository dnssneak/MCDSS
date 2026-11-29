"""Signed JWTs for sessions and password reset links. None are stored in the database."""

import hashlib
import hmac
import uuid
from datetime import UTC, datetime, timedelta
from enum import StrEnum

import jwt

from app.core.config import get_settings
from app.models import AppUser

ALGORITHM = "HS256"


class TokenType(StrEnum):
    ACCESS = "access"
    REFRESH = "refresh"
    RESET = "reset"


# The browser ends a session after 30 idle minutes. While the user is active, it refreshes the
# session at most once a minute, so the refresh token needs one more minute.
LIFETIMES = {
    TokenType.ACCESS: timedelta(minutes=5),
    TokenType.REFRESH: timedelta(minutes=31),
    TokenType.RESET: timedelta(minutes=30),
}


def _password_fingerprint(user: AppUser) -> str:
    """Changes with the password, which ends older sessions and makes reset links single-use."""
    secret = get_settings().jwt_secret.get_secret_value().encode()
    return hmac.new(secret, user.password_hash.encode(), hashlib.sha256).hexdigest()


def create_token(user: AppUser, token_type: TokenType) -> str:
    claims = {
        "sub": str(user.user_id),
        "type": token_type,
        "pwd": _password_fingerprint(user),
        "exp": datetime.now(UTC) + LIFETIMES[token_type],
    }
    return jwt.encode(claims, get_settings().jwt_secret.get_secret_value(), ALGORITHM)


def read_user_id(token: str, token_type: TokenType) -> uuid.UUID | None:
    """Returns None if the token is invalid, expired or of another type."""
    claims = _decode(token)
    if claims is None or claims["type"] != token_type:
        return None
    return uuid.UUID(claims["sub"])


def matches_password(token: str, user: AppUser) -> bool:
    claims = _decode(token)
    return claims is not None and hmac.compare_digest(claims["pwd"], _password_fingerprint(user))


def _decode(token: str) -> dict | None:
    try:
        return jwt.decode(
            token,
            get_settings().jwt_secret.get_secret_value(),
            [ALGORITHM],
            options={"require": ["sub", "type", "pwd", "exp"]},
        )
    except jwt.InvalidTokenError:
        return None
