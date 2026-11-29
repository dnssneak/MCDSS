"""Shared route dependencies: the database session, the signed-in user and role checks."""

from collections.abc import Callable
from typing import Annotated

from fastapi import Depends
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.orm import Session

from app.core.errors import AppError
from app.core.tokens import TokenType
from app.db.session import get_session
from app.models import AppUser, Role
from app.services import auth_service

DbSession = Annotated[Session, Depends(get_session)]
Bearer = Annotated[
    HTTPAuthorizationCredentials | None, Depends(HTTPBearer(auto_error=False))
]


def current_user(session: DbSession, bearer: Bearer) -> AppUser:
    token = bearer.credentials if bearer else None
    return auth_service.get_session_user(session, token, TokenType.ACCESS)


CurrentUser = Annotated[AppUser, Depends(current_user)]


def require_role(role: Role) -> Callable[[AppUser], AppUser]:
    def check(user: CurrentUser) -> AppUser:
        if user.role != role:
            raise AppError(403, "ACCESS_DENIED", "You do not have access to this page.")
        return user

    return check


require_head = require_role(Role.HEAD_RADIOLOGIST)
CurrentHead = Annotated[AppUser, Depends(require_head)]
