"""Short IDs shown to users. The ERD has no column for them, so the number is the last 5 digits
of the record's UUID (DECISIONS.md)."""

import uuid
from datetime import datetime

from app.core.local_time import LOCAL_TIME


def _get_number(record_id: uuid.UUID) -> str:
    return str(record_id)[-5:]


def format_patient_id(patient_id: uuid.UUID, created_at: datetime) -> str:
    """For example "PT-2026-00148"."""
    return f"PT-{created_at.astimezone(LOCAL_TIME).year}-{_get_number(patient_id)}"


def format_xray_id(xray_id: uuid.UUID) -> str:
    """For example "XR-00311"."""
    return f"XR-{_get_number(xray_id)}"
