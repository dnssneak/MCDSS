"""Signing in and out, registration and password recovery (UC-01, UC-02, SFR-001 to SFR-003)."""

from typing import Annotated

from fastapi import APIRouter, BackgroundTasks, Cookie, Response

from app.api.deps import DbSession
from app.api.session_cookie import end_session, start_session
from app.core.tokens import TokenType
from app.schemas.auth import (
    ForgotPasswordIn,
    LoginIn,
    RegisterIn,
    ResetAccountOut,
    ResetPasswordIn,
    ResetTokenIn,
    SessionOut,
)
from app.services import (
    account_service,
    auth_service,
    dashboard_service,
    email_service,
    password_service,
)

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/login")
def login(details: LoginIn, response: Response, session: DbSession) -> SessionOut:
    user = auth_service.login(session, details.email, details.password)
    dashboard_service.record_visit(session, user.user_id)
    return start_session(response, session, user)


@router.post("/refresh")
def refresh(
    response: Response,
    session: DbSession,
    refresh_token: Annotated[str | None, Cookie()] = None,
) -> SessionOut:
    user = auth_service.get_session_user(session, refresh_token, TokenType.REFRESH)
    return start_session(response, session, user)


@router.post("/logout", status_code=204)
def logout(response: Response) -> None:
    end_session(response)


@router.post("/register", status_code=201)
def register(details: RegisterIn, session: DbSession) -> None:
    account_service.register(session, details)


@router.post("/forgot-password", status_code=202)
def forgot_password(
    details: ForgotPasswordIn, session: DbSession, background: BackgroundTasks
) -> None:
    """Gives the same reply whether or not the email is registered."""
    reset = password_service.create_reset_link(session, details.email)
    if reset:
        background.add_task(email_service.send_reset_email, details.email, *reset)


@router.post("/reset-password/check")
def check_reset_link(details: ResetTokenIn, session: DbSession) -> ResetAccountOut:
    user = password_service.get_reset_user(session, details.token)
    return ResetAccountOut(email=user.email)


@router.post("/reset-password", status_code=204)
def reset_password(
    details: ResetPasswordIn, response: Response, session: DbSession
) -> None:
    password_service.reset_password(session, details.token, details.new_password)
    end_session(response)
