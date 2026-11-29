"""Writes the activity log (SFR-022): ActivityLog.recordActivity() in the class diagram."""

import uuid
from enum import StrEnum

from sqlalchemy.orm import Session

from app.models import ActivityLog


class ActivityType(StrEnum):
    APPROVED_REGISTRATION = "APPROVED_REGISTRATION"
    REJECTED_REGISTRATION = "REJECTED_REGISTRATION"


def record_activity(
    session: Session, user_id: uuid.UUID, activity_type: ActivityType, details: str
) -> None:
    """Does not commit, so the entry is saved together with the action it describes."""
    session.add(ActivityLog(user_id=user_id, activity_type=activity_type, details=details))
