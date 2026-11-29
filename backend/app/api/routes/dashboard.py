"""Dashboard numbers for the signed-in user's role (SFR-020)."""

from fastapi import APIRouter, Depends

from app.api.deps import CurrentUser, DbSession, require_permission
from app.core.permissions import Action
from app.models import Role
from app.schemas.dashboard import DashboardOut
from app.services import dashboard_service

router = APIRouter(
    prefix="/dashboard",
    tags=["dashboard"],
    dependencies=[Depends(require_permission(Action.ACCESS_DASHBOARD))],
)


@router.get("")
def read_dashboard(user: CurrentUser, session: DbSession) -> DashboardOut:
    if user.role != Role.HEAD_RADIOLOGIST:
        return DashboardOut(pending_registrations=None)
    pending = dashboard_service.get_pending_registrations(session, user.user_id)
    return DashboardOut(pending_registrations=pending)


@router.post("/visit", status_code=204)
def record_visit(user: CurrentUser, session: DbSession) -> None:
    dashboard_service.record_visit(session, user.user_id)
