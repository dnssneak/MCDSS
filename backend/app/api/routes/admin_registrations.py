"""Registration requests and decisions, for the Head Radiologist (UC-04, SFR-017)."""

import uuid
from datetime import UTC, datetime

from fastapi import APIRouter, BackgroundTasks, Depends

from app.api.deps import CurrentHead, DbSession, require_head
from app.models import AccountStatus
from app.schemas.reason import ReasonIn
from app.schemas.registration import RegistrationOut
from app.services import email_service, registration_service

router = APIRouter(
    prefix="/admin/registrations", tags=["admin"], dependencies=[Depends(require_head)]
)


@router.get("")
def list_registrations(
    session: DbSession, status: AccountStatus = AccountStatus.PENDING
) -> list[RegistrationOut]:
    users = registration_service.list_registrations(session, status)
    return [RegistrationOut.from_user(user) for user in users]


@router.post("/{user_id}/approve", status_code=204)
def approve(
    user_id: uuid.UUID, head: CurrentHead, session: DbSession, background: BackgroundTasks
) -> None:
    user = registration_service.approve(session, head, user_id)
    background.add_task(
        email_service.send_approval_email,
        user.email,
        user.full_name,
        head.full_name,
        user.approved_at,
    )


@router.post("/{user_id}/reject", status_code=204)
def reject(
    user_id: uuid.UUID,
    details: ReasonIn,
    head: CurrentHead,
    session: DbSession,
    background: BackgroundTasks,
) -> None:
    user, sent_at = registration_service.reject(session, head, user_id, details.reason)
    background.add_task(
        email_service.send_rejection_email,
        user.email,
        user.full_name,
        details.reason,
        sent_at,
        datetime.now(UTC),
    )
