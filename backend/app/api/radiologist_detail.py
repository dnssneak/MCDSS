"""Collects everything shown on a radiologist's page (AD-11)."""

from sqlalchemy.orm import Session

from app.core.permissions import PERMISSION_GROUPS
from app.models import AccountStatus, AppUser
from app.schemas.activity import ActivityOut
from app.schemas.radiologist import PermissionGroupOut, PermissionOut, RadiologistDetailOut
from app.services.access_service import get_allowed_actions
from app.services.activity_log_service import ActivityFilters, get_entries
from app.services.activity_service import ActivityType, get_decision_maker
from app.services.radiologist_service import count_patients, count_xrays
from app.services.status_reason import get_suspension

RECENT_ENTRIES = 5


def build_detail(session: Session, user: AppUser) -> RadiologistDetailOut:
    suspended_at = suspended_by = approved_by = None
    reason = user.status_reason
    if user.account_status == AccountStatus.PENDING:
        reason = None  # holds the time the request was sent, not a reason
    elif user.account_status == AccountStatus.SUSPENDED:
        suspended_at, reason = get_suspension(user)
        suspended_by = get_decision_maker(session, user, ActivityType.SUSPENDED_ACCOUNT)
    if user.approved_at:
        approved_by = get_decision_maker(session, user, ActivityType.APPROVED_REGISTRATION)

    recent = get_entries(session, ActivityFilters(user_id=user.user_id), size=RECENT_ENTRIES)
    return RadiologistDetailOut(
        user_id=user.user_id,
        full_name=user.full_name,
        email=user.email,
        role=user.role,
        account_status=user.account_status,
        approved_at=user.approved_at,
        approved_by=approved_by,
        suspended_at=suspended_at,
        suspended_by=suspended_by,
        status_reason=reason,
        patient_count=count_patients(session, user.user_id),
        xray_count=count_xrays(session, user.user_id),
        permission_groups=_build_permission_groups(session, user),
        recent_activity=[ActivityOut.from_entry(entry, name) for entry, name in recent],
    )


def _build_permission_groups(session: Session, user: AppUser) -> list[PermissionGroupOut]:
    allowed = get_allowed_actions(session, user.user_id)
    return [
        PermissionGroupOut(
            name=group,
            permissions=[
                PermissionOut(action=action, name=name, is_allowed=action in allowed)
                for action, name in names.items()
            ],
        )
        for group, names in PERMISSION_GROUPS.items()
    ]
