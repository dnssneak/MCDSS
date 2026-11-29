"""Radiologist accounts and permissions, for the Head Radiologist (UC-04, SFR-018)."""

import uuid
from typing import Annotated

from fastapi import APIRouter, Depends, Query

from app.api.deps import CurrentHead, DbSession, require_head
from app.api.radiologist_detail import build_detail
from app.models import AccountStatus
from app.schemas.radiologist import PermissionsIn, RadiologistDetailOut, RadiologistOut
from app.schemas.reason import ReasonIn
from app.services import radiologist_service

router = APIRouter(
    prefix="/admin/radiologists", tags=["admin"], dependencies=[Depends(require_head)]
)


@router.get("")
def list_radiologists(
    session: DbSession,
    status: AccountStatus | None = None,
    search: Annotated[str, Query(max_length=254)] = "",
) -> list[RadiologistOut]:
    rows = radiologist_service.list_radiologists(session, status, search.strip())
    return [
        RadiologistOut(
            user_id=user.user_id,
            full_name=user.full_name,
            email=user.email,
            account_status=user.account_status,
            patient_count=patient_count,
            last_active=dashboard.last_accessed if dashboard else None,
        )
        for user, patient_count, dashboard in rows
    ]


@router.get("/{user_id}")
def read_radiologist(user_id: uuid.UUID, session: DbSession) -> RadiologistDetailOut:
    return build_detail(session, radiologist_service.get_radiologist(session, user_id))


@router.post("/{user_id}/suspend", status_code=204)
def suspend(
    user_id: uuid.UUID, details: ReasonIn, head: CurrentHead, session: DbSession
) -> None:
    radiologist_service.suspend(session, head, user_id, details.reason)


@router.post("/{user_id}/reactivate", status_code=204)
def reactivate(user_id: uuid.UUID, head: CurrentHead, session: DbSession) -> None:
    radiologist_service.reactivate(session, head, user_id)


@router.put("/{user_id}/permissions", status_code=204)
def update_permissions(
    user_id: uuid.UUID, details: PermissionsIn, head: CurrentHead, session: DbSession
) -> None:
    radiologist_service.update_permissions(session, head, user_id, details.allowed)
