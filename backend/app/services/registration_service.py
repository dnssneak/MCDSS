"""The Head Radiologist's decisions on registrations (UC-04, SFR-017, figure 5.4.3)."""

import uuid
from collections.abc import Sequence
from datetime import UTC, datetime

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.errors import AppError
from app.models import AccountStatus, AppUser, Role
from app.services.access_service import assign_default_permissions
from app.services.activity_service import ActivityType, describe_account, record_activity
from app.services.dashboard_service import update_pending_registrations
from app.services.radiologist_service import get_radiologist
from app.services.status_reason import get_sent_at

# Newest first. A pending request's status_reason holds the time it was sent.
NEWEST_FIRST = {
    AccountStatus.PENDING: AppUser.status_reason.desc().nulls_last(),
    AccountStatus.APPROVED: AppUser.approved_at.desc().nulls_last(),
}


def list_registrations(
    session: Session, status: AccountStatus, limit: int | None = None
) -> Sequence[AppUser]:
    query = select(AppUser).where(
        AppUser.role == Role.RADIOLOGIST, AppUser.account_status == status
    )
    if status in NEWEST_FIRST:
        query = query.order_by(NEWEST_FIRST[status])
    return session.scalars(query.order_by(AppUser.full_name).limit(limit)).all()


def approve(session: Session, head: AppUser, user_id: uuid.UUID) -> AppUser:
    """A rejected request can also be approved, for example after a mistake (DECISIONS.md)."""
    user = _get_request(session, user_id, {AccountStatus.PENDING, AccountStatus.REJECTED})
    user.account_status = AccountStatus.APPROVED
    user.approved_at = datetime.now(UTC)
    user.status_reason = None
    assign_default_permissions(session, user)
    return _save_decision(session, head, user, ActivityType.APPROVED_REGISTRATION)


def reject(
    session: Session, head: AppUser, user_id: uuid.UUID, reason: str
) -> tuple[AppUser, datetime | None]:
    """Also returns when the request was sent, because the reason replaces that date."""
    user = _get_request(session, user_id, {AccountStatus.PENDING})
    sent_at = get_sent_at(user)
    user.account_status = AccountStatus.REJECTED
    user.status_reason = reason
    _save_decision(session, head, user, ActivityType.REJECTED_REGISTRATION)
    return user, sent_at


def _get_request(
    session: Session, user_id: uuid.UUID, allowed: set[AccountStatus]
) -> AppUser:
    user = get_radiologist(session, user_id, lock=True)
    if user.account_status not in allowed:
        raise AppError(409, "ALREADY_DECIDED", "This registration has already been decided.")
    return user


def _save_decision(
    session: Session, head: AppUser, user: AppUser, activity_type: ActivityType
) -> AppUser:
    """Everything is saved together. If it fails, the account keeps its old status (UC-04)."""
    record_activity(session, head.user_id, activity_type, describe_account(user))
    update_pending_registrations(session)
    session.commit()
    return user
