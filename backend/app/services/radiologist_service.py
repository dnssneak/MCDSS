"""Radiologist accounts, for the Head Radiologist (UC-04, SFR-018, figure 5.4.3)."""

import uuid
from collections.abc import Sequence

from sqlalchemy import Select, case, func, or_, select
from sqlalchemy.orm import Session

from app.core.errors import AppError
from app.core.permissions import PERMISSION_NAMES, Action
from app.models import AccountStatus, AppUser, ChestXRay, ClinicianDashboard, Patient, Role
from app.services.access_service import set_permissions
from app.services.activity_service import ActivityType, describe_account, record_activity
from app.services.status_reason import format_suspension

# Pending accounts are on the Registrations page instead. Listed in this order (AD-09).
LISTED = (AccountStatus.APPROVED, AccountStatus.SUSPENDED, AccountStatus.REJECTED)

Row = tuple[AppUser, int, ClinicianDashboard | None]


PATIENT_COUNT = (
    select(func.count())
    .where(Patient.created_by == AppUser.user_id)
    .correlate(AppUser)
    .scalar_subquery()
)


def _build_query(*statuses: AccountStatus) -> Select[Row]:
    """Each radiologist, with their number of patients and their dashboard."""
    return (
        select(AppUser, PATIENT_COUNT, ClinicianDashboard)
        .outerjoin(ClinicianDashboard, ClinicianDashboard.user_id == AppUser.user_id)
        .where(AppUser.role == Role.RADIOLOGIST, AppUser.account_status.in_(statuses))
    )


def list_by_patients(session: Session, limit: int) -> Sequence[Row]:
    """Active and suspended radiologists, starting with the most patients (AD-01)."""
    return session.execute(
        _build_query(AccountStatus.APPROVED, AccountStatus.SUSPENDED)
        .order_by(
            PATIENT_COUNT.desc(),
            ClinicianDashboard.last_accessed.desc().nulls_last(),
            AppUser.full_name,
        )
        .limit(limit)
    ).all()


def list_radiologists(
    session: Session, status: AccountStatus | None, search: str
) -> Sequence[Row]:
    query = _build_query(*LISTED)
    if status:
        query = query.where(AppUser.account_status == status)
    if search:
        query = query.where(
            or_(
                AppUser.full_name.icontains(search, autoescape=True),
                AppUser.email.icontains(search, autoescape=True),
            )
        )
    status_order = case(
        {value: position for position, value in enumerate(LISTED)},
        value=AppUser.account_status,
    )
    return session.execute(
        query.order_by(
            status_order,
            ClinicianDashboard.last_accessed.desc().nulls_last(),
            AppUser.full_name,
        )
    ).all()


def get_radiologist(session: Session, user_id: uuid.UUID, lock: bool = False) -> AppUser:
    """The lock stops two changes to the same account at the same moment."""
    user = session.get(AppUser, user_id, with_for_update=lock)
    if user is None or user.role != Role.RADIOLOGIST:
        raise AppError(404, "NOT_FOUND", "This account does not exist.")
    return user


def count_patients(session: Session, user_id: uuid.UUID) -> int:
    return session.scalar(select(func.count()).where(Patient.created_by == user_id))


def count_xrays(session: Session, user_id: uuid.UUID) -> int:
    return session.scalar(
        select(func.count())
        .select_from(ChestXRay)
        .join(Patient, Patient.patient_id == ChestXRay.patient_id)
        .where(Patient.created_by == user_id)
    )


def suspend(session: Session, head: AppUser, user_id: uuid.UUID, reason: str) -> None:
    """Their sessions end at once, because every request checks the account status."""
    user = get_radiologist(session, user_id, lock=True)
    _require_status(user, AccountStatus.APPROVED)
    user.account_status = AccountStatus.SUSPENDED
    user.status_reason = format_suspension(reason)
    record_activity(
        session, head.user_id, ActivityType.SUSPENDED_ACCOUNT, describe_account(user)
    )
    session.commit()


def reactivate(session: Session, head: AppUser, user_id: uuid.UUID) -> None:
    """Their permissions were not changed, so they get back the ones they had."""
    user = get_radiologist(session, user_id, lock=True)
    _require_status(user, AccountStatus.SUSPENDED)
    user.account_status = AccountStatus.APPROVED
    user.status_reason = None
    record_activity(
        session, head.user_id, ActivityType.REACTIVATED_ACCOUNT, describe_account(user)
    )
    session.commit()


def update_permissions(
    session: Session, head: AppUser, user_id: uuid.UUID, allowed: set[Action]
) -> None:
    """Each permission is separate, so turning one off does not change the others."""
    user = get_radiologist(session, user_id, lock=True)
    _require_status(user, AccountStatus.APPROVED, AccountStatus.SUSPENDED)
    changed = set_permissions(session, user, allowed)
    if changed:
        names = "; ".join(
            f"{name}: {'on' if changed[action] else 'off'}"
            for action, name in PERMISSION_NAMES.items()
            if action in changed
        )
        details = f"{describe_account(user)} · {names}"
        record_activity(session, head.user_id, ActivityType.CHANGED_PERMISSIONS, details)
    session.commit()


def _require_status(user: AppUser, *allowed: AccountStatus) -> None:
    if user.account_status not in allowed:
        raise AppError(
            409, "STATUS_CHANGED", "The status of this account has changed. Open it again."
        )
