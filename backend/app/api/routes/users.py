"""The signed-in user's own account (SFR-003)."""

from fastapi import APIRouter, Response

from app.api.deps import CurrentUser, DbSession
from app.api.session_cookie import start_session
from app.schemas.auth import ChangePasswordIn, SessionOut
from app.schemas.user import UserOut
from app.services import password_service
from app.services.access_service import get_allowed_actions

router = APIRouter(prefix="/users/me", tags=["users"])


@router.get("")
def read_me(user: CurrentUser, session: DbSession) -> UserOut:
    return UserOut.from_user(user, get_allowed_actions(session, user.user_id))


@router.post("/password")
def change_password(
    details: ChangePasswordIn, response: Response, user: CurrentUser, session: DbSession
) -> SessionOut:
    """Ends every older session, then starts a new one so this device stays signed in (AC-01)."""
    password_service.change_password(
        session, user, details.current_password, details.new_password
    )
    return start_session(response, session, user)
