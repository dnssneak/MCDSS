"""Activity log entries and filters (AD-11, AD-23)."""

import uuid
from datetime import datetime

from pydantic import BaseModel

from app.models import ActivityLog
from app.services.activity_service import ActivityType


class ActivityOut(BaseModel):
    log_id: uuid.UUID
    time: datetime
    full_name: str
    action: ActivityType
    label: str
    details: str

    @classmethod
    def from_entry(cls, entry: ActivityLog, full_name: str) -> "ActivityOut":
        action = ActivityType(entry.activity_type)
        return cls(
            log_id=entry.log_id,
            time=entry.activity_timestamp,
            full_name=full_name,
            action=action,
            label=action.label,
            details=entry.details,
        )


class ActivityPageOut(BaseModel):
    entries: list[ActivityOut]
    total: int
    page_size: int


class ActivityUserOut(BaseModel):
    user_id: uuid.UUID
    full_name: str


class ActivityActionOut(BaseModel):
    action: ActivityType
    label: str


class ActivityOptionsOut(BaseModel):
    """Choices for the filters."""

    users: list[ActivityUserOut]
    actions: list[ActivityActionOut]
