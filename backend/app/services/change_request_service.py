"""Reads change requests (figure 5.4.5). Radiologists send them, and the Head decides."""

import uuid
from collections.abc import Iterable, Sequence

from sqlalchemy import func, or_, select
from sqlalchemy.orm import Session

from app.core.display_ids import format_request_id
from app.models import ActivityLog, AppUser, ChangeRequest, Patient, RequestStatus, Role
from app.schemas.change_request import Decision
from app.services.activity_service import ActivityType
from app.services.patient_query_service import RECORD_COUNT, XRAY_COUNT

DECISIONS = (ActivityType.APPROVED_CHANGE_REQUEST, ActivityType.REJECTED_CHANGE_REQUEST)
ReviewRow = tuple[ChangeRequest, str, Patient | None, int, int]


def count_pending(session: Session, requested_by: uuid.UUID) -> int:
    return session.scalar(
        select(func.count()).where(
            ChangeRequest.status == RequestStatus.PENDING,
            ChangeRequest.requested_by == requested_by,
        )
    )


def get_recent_requests(
    session: Session, requested_by: uuid.UUID, limit: int
) -> Sequence[ChangeRequest]:
    return session.scalars(
        select(ChangeRequest)
        .where(ChangeRequest.requested_by == requested_by)
        .order_by(ChangeRequest.requested_at.desc(), ChangeRequest.request_id)
        .limit(limit)
    ).all()


def get_pending_requests(
    session: Session, limit: int
) -> Sequence[tuple[ChangeRequest, str]]:
    """Each request, newest first, with the name of the radiologist who sent it."""
    return session.execute(
        select(ChangeRequest, AppUser.full_name)
        .join(AppUser, AppUser.user_id == ChangeRequest.requested_by)
        .where(ChangeRequest.status == RequestStatus.PENDING)
        .order_by(ChangeRequest.requested_at.desc(), ChangeRequest.request_id)
        .limit(limit)
    ).all()


def list_for_review(session: Session, status: RequestStatus) -> Sequence[ReviewRow]:
    """One tab of the Change requests page (AD-17), newest first. The patient is empty once it
    has been deleted, and then it has no records."""
    return session.execute(
        select(ChangeRequest, AppUser.full_name, Patient, RECORD_COUNT, XRAY_COUNT)
        .join(AppUser, AppUser.user_id == ChangeRequest.requested_by)
        .outerjoin(Patient, Patient.patient_id == ChangeRequest.patient_id)
        .where(ChangeRequest.status == status)
        .order_by(ChangeRequest.requested_at.desc(), ChangeRequest.request_id)
    ).all()


def get_decisions(
    session: Session, request_ids: Iterable[uuid.UUID]
) -> dict[uuid.UUID, Decision]:
    """Who decided each request, and when. ChangeRequest has no column for this, so it comes
    from the decision's log entry, which ends with the request's ID (D19, 6 Dec 2026)."""
    labels = {format_request_id(request_id): request_id for request_id in request_ids}
    if not labels:
        return {}
    entries = session.execute(
        select(ActivityLog.details, AppUser.full_name, ActivityLog.activity_timestamp)
        .join(AppUser, AppUser.user_id == ActivityLog.user_id)
        .where(
            ActivityLog.activity_type.in_(DECISIONS),
            or_(*(ActivityLog.details.endswith(f" · {label}") for label in labels)),
        )
    ).all()
    return {
        labels[details.rsplit(" · ", 1)[1]]: Decision(decided_by=name, decided_at=time)
        for details, name, time in entries
    }


def get_patient_requests(
    session: Session, user: AppUser, patient: Patient
) -> tuple[tuple[ChangeRequest, str] | None, tuple[ChangeRequest, str] | None]:
    """The request waiting for a decision (PT-13), and, for the radiologist who sent it, their
    latest request if it was rejected (PT-14). A newer request replaces the rejected one."""
    query = (
        select(ChangeRequest, AppUser.full_name)
        .join(AppUser, AppUser.user_id == ChangeRequest.requested_by)
        .where(ChangeRequest.patient_id == patient.patient_id)
        .order_by(ChangeRequest.requested_at.desc(), ChangeRequest.request_id)
        .limit(1)
    )
    pending = session.execute(query.where(ChangeRequest.status == RequestStatus.PENDING)).first()
    if user.role == Role.HEAD_RADIOLOGIST:
        return pending, None
    latest = session.execute(query.where(ChangeRequest.requested_by == user.user_id)).first()
    rejected = latest if latest and latest[0].status == RequestStatus.REJECTED else None
    return pending, rejected
