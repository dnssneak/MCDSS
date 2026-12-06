"""Writes to the activity log (SFR-022): ActivityLog.recordActivity() in the class diagram."""

import uuid
from datetime import timedelta
from enum import StrEnum

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.models import ActivityLog, AppUser


class ActivityType(StrEnum):
    """Everything that is logged, and nothing else (DECISIONS.md)."""

    VIEWED_PATIENT = "VIEWED_PATIENT"
    ADDED_PATIENT = "ADDED_PATIENT"
    # The Head Radiologist's direct changes (DECISIONS.md, 6 Dec 2026).
    EDITED_PATIENT = "EDITED_PATIENT"
    DELETED_PATIENT = "DELETED_PATIENT"
    ADDED_CLINICAL_RECORD = "ADDED_CLINICAL_RECORD"
    EDITED_CLINICAL_RECORD = "EDITED_CLINICAL_RECORD"  # DECISIONS.md, 6 Dec 2026
    UPLOADED_CHEST_XRAY = "UPLOADED_CHEST_XRAY"
    VIEWED_CHEST_XRAY = "VIEWED_CHEST_XRAY"
    SENT_CHANGE_REQUEST = "SENT_CHANGE_REQUEST"
    APPROVED_CHANGE_REQUEST = "APPROVED_CHANGE_REQUEST"
    REJECTED_CHANGE_REQUEST = "REJECTED_CHANGE_REQUEST"
    APPROVED_REGISTRATION = "APPROVED_REGISTRATION"
    REJECTED_REGISTRATION = "REJECTED_REGISTRATION"
    SUSPENDED_ACCOUNT = "SUSPENDED_ACCOUNT"
    REACTIVATED_ACCOUNT = "REACTIVATED_ACCOUNT"
    CHANGED_PERMISSIONS = "CHANGED_PERMISSIONS"

    @property
    def label(self) -> str:
        """As on AD-23, for example "Uploaded chest X-ray"."""
        return self.value.replace("_", " ").capitalize().replace("xray", "X-ray")


def describe_account(user: AppUser) -> str:
    return f"{user.full_name} ({user.email})"


def split_record(details: str) -> tuple[str, str]:
    """Patient work is logged as "ID · patient name" (AD-23). IDs never contain " · ". An upload
    ends with the file name (D19), which never contains "·": "XR-00311 · Ayesha Khan · scan.png"."""
    display_id, _, patient_name = details.partition(" · ")
    if display_id.startswith("XR-") and " · " in patient_name:
        patient_name = patient_name.rpartition(" · ")[0]
    return display_id, patient_name


def record_activity(
    session: Session,
    user_id: uuid.UUID,
    activity_type: ActivityType,
    details: str,
    patient_id: uuid.UUID | None = None,
) -> None:
    """Does not commit, so the entry is saved together with the action it describes. Patient
    work also links the patient (ERD: LOGGED FOR), which the History tab reads (PT-15)."""
    session.add(
        ActivityLog(
            user_id=user_id,
            activity_type=activity_type,
            details=details,
            patient_id=patient_id,
        )
    )


# The same page opened again this soon is one view: React's development mode loads each page
# twice, and a quick refresh is not a new look at the record.
REPEAT_VIEW = timedelta(seconds=10)


def record_view(
    session: Session,
    user_id: uuid.UUID,
    activity_type: ActivityType,
    details: str,
    patient_id: uuid.UUID,
) -> None:
    """Logs a view (patient or chest X-ray) unless the same user logged the same view moments
    ago. The lock makes a second, simultaneous request wait until the first is saved; it is
    released when the transaction ends."""
    session.execute(select(func.pg_advisory_xact_lock(func.hashtext(f"{user_id}|{details}"))))
    repeated = session.scalar(
        select(ActivityLog.log_id)
        .where(
            ActivityLog.user_id == user_id,
            ActivityLog.activity_type == activity_type,
            ActivityLog.details == details,
            ActivityLog.activity_timestamp > func.now() - REPEAT_VIEW,
        )
        .limit(1)
    )
    if repeated is None:
        record_activity(session, user_id, activity_type, details, patient_id)


def get_decision_maker(
    session: Session, user: AppUser, activity_type: ActivityType
) -> str | None:
    """Who last made this decision about the account. Emails are unique and never change."""
    return session.scalar(
        select(AppUser.full_name)
        .join(ActivityLog, ActivityLog.user_id == AppUser.user_id)
        .where(
            ActivityLog.activity_type == activity_type,
            ActivityLog.details.endswith(f"({user.email})", autoescape=True),
        )
        .order_by(ActivityLog.activity_timestamp.desc())
        .limit(1)
    )
