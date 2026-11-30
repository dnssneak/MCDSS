"""The signed-in user's own account (SFR-003)."""

from fastapi import APIRouter, Response
from sqlalchemy.orm import Session

from app.api.deps import CurrentUser, DbSession
from app.api.session_cookie import start_session
from app.models import AppUser
from app.schemas.auth import ChangePasswordIn, SessionOut
from app.schemas.user import ProfileIn, ProfileOut, UserOut
from app.services import password_service, profile_service
from app.services.access_service import get_allowed_actions

router = APIRouter(prefix="/users/me", tags=["users"])


@router.get("")
def read_me(user: CurrentUser, session: DbSession) -> ProfileOut:
    return _build_profile(session, user)


@router.patch("")
def update_me(details: ProfileIn, user: CurrentUser, session: DbSession) -> ProfileOut:
    profile_service.update_profile(session, user, details.full_name, details.phone)
    return _build_profile(session, user)


@router.post("/password")
def change_password(
    details: ChangePasswordIn, response: Response, user: CurrentUser, session: DbSession
) -> SessionOut:
    """Ends every older session, then starts a new one so this device stays signed in (AC-01)."""
    password_service.change_password(
        session, user, details.current_password, details.new_password
    )
    return start_session(response, session, user)


def _build_profile(session: Session, user: AppUser) -> ProfileOut:
    details = UserOut.from_user(user, get_allowed_actions(session, user.user_id))
    return ProfileOut(
        **details.model_dump(),
        phone=user.phone,
        account_status=user.account_status,
        approved_at=user.approved_at,
        last_active=profile_service.get_last_active(session, user.user_id),
    )
