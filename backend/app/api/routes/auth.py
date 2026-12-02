"""Signing in and out, registration and password recovery (UC-01, UC-02, SFR-001 to SFR-003)."""

from typing import Annotated

from fastapi import APIRouter, BackgroundTasks, Cookie, Response

from app.api.deps import DbSession
from app.api.session_cookie import end_session, start_session
from app.core.tokens import TokenType
from app.models import Role
from app.schemas.auth import (
    ForgotPasswordIn,
    LoginIn,
    RegisterIn,
    RegisterWithCodeIn,
    ResetAccountOut,
    ResetPasswordIn,
    ResetTokenIn,
    SessionOut,
)
from app.services import (
    account_service,
    auth_service,
    dashboard_service,
    email_code_service,
    email_service,
    password_service,
)

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/login")
def login(details: LoginIn, response: Response, session: DbSession) -> SessionOut:
    user = auth_service.login(session, details.email, details.password)
    # "Your account is approved" shows only after a radiologist's first sign-in (DECISIONS.md).
    first_sign_in = user.role == Role.RADIOLOGIST and not dashboard_service.has_visited(
        session, user.user_id
    )
    dashboard_service.record_visit(session, user.user_id)
    return start_session(response, session, user, show_approval_notice=first_sign_in)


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


@router.post("/register/code", status_code=202)
def send_registration_code(details: RegisterIn, session: DbSession) -> None:
    """Step 1: checks the details, then emails a code that Supabase makes (DECISIONS.md)."""
    account_service.check_can_register(session, details.email, details.license_number)
    session.rollback()  # frees the database connection while the email is sent
    email_code_service.send_code(details.email, details.full_name)


@router.post("/register", status_code=201)
def register(details: RegisterWithCodeIn, session: DbSession) -> None:
    """Step 2: only a confirmed email reaches the Head Radiologist's list (figure 5.4.2)."""
    account_service.check_can_register(session, details.email, details.license_number)
    session.rollback()
    email_code_service.check_code(details.email, details.code)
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
