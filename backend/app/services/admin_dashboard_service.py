"""Numbers and lists on the Head Radiologist's dashboard (AdminDashboard, AD-01, SFR-020)."""

import uuid
from collections.abc import Sequence

from sqlalchemy import ColumnElement, Row, ScalarSelect, func, select
from sqlalchemy.orm import Session

from app.core.local_time import get_start_of_week
from app.models import (
    AccountStatus,
    ActivityLog,
    AdminDashboard,
    AppUser,
    ChangeRequest,
    ChestXRay,
    Patient,
    RequestStatus,
    Role,
)
from app.services.activity_service import ActivityType

ADDITIONS = (
    ActivityType.ADDED_PATIENT,
    ActivityType.ADDED_CLINICAL_RECORD,
    ActivityType.UPLOADED_CHEST_XRAY,
)


def _count(*conditions: ColumnElement[bool]) -> ScalarSelect[int]:
    return select(func.count()).where(*conditions).scalar_subquery()


def get_counts(session: Session, user_id: uuid.UUID) -> Row:
    """All the numbers in one query, because the sidebar also loads them on every page.

    Heads are not counted as radiologists, but what they add this week is counted.
    """
    start = get_start_of_week()
    radiologist = AppUser.role == Role.RADIOLOGIST
    active = AppUser.account_status == AccountStatus.APPROVED
    suspended = AppUser.account_status == AccountStatus.SUSPENDED
    return session.execute(
        select(
            AdminDashboard.pending_registrations,
            _count(ChangeRequest.status == RequestStatus.PENDING).label("pending_requests"),
            _count(radiologist, active).label("active_radiologists"),
            _count(radiologist, suspended).label("suspended_radiologists"),
            _count(Patient.created_at >= start).label("patients_this_week"),
            _count(ChestXRay.uploaded_at >= start).label("xrays_this_week"),
        ).where(AdminDashboard.user_id == user_id)
    ).one()


def get_recent_additions(
    session: Session, limit: int
) -> Sequence[tuple[ActivityLog, str]]:
    """Each entry, with who added it. From the log, so entries remain after a hard delete."""
    return session.execute(
        select(ActivityLog, AppUser.full_name)
        .join(AppUser, AppUser.user_id == ActivityLog.user_id)
        .where(ActivityLog.activity_type.in_(ADDITIONS))
        .order_by(ActivityLog.activity_timestamp.desc(), ActivityLog.log_id)
        .limit(limit)
    ).all()
