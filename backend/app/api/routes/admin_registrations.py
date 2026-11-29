"""Registrations waiting for the Head Radiologist (UC-04, SFR-017)."""

from fastapi import APIRouter, Depends

from app.api.deps import DbSession, require_role
from app.models import AccountStatus, Role
from app.schemas.user import RegistrationOut
from app.services import account_service

router = APIRouter(
    prefix="/admin/registrations",
    tags=["admin"],
    dependencies=[Depends(require_role(Role.HEAD_RADIOLOGIST))],
)


@router.get("")
def list_registrations(
    session: DbSession, status: AccountStatus = AccountStatus.PENDING
) -> list[RegistrationOut]:
    users = account_service.list_registrations(session, status)
    return [RegistrationOut.model_validate(user) for user in users]
