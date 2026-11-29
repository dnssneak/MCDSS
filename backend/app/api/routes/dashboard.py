"""The dashboard for the signed-in user's role (UC-01 step 5, SFR-020)."""

from fastapi import APIRouter, Depends

from app.api.admin_dashboard import build_admin_dashboard
from app.api.clinician_dashboard import build_clinician_dashboard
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
    if user.role == Role.HEAD_RADIOLOGIST:
        return DashboardOut(admin=build_admin_dashboard(session, user))
    return DashboardOut(clinician=build_clinician_dashboard(session, user))


@router.post("/visit", status_code=204)
def record_visit(user: CurrentUser, session: DbSession) -> None:
    dashboard_service.record_visit(session, user.user_id)
