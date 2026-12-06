"""Short IDs shown to users. The ERD has no column for them, so the number is the last 5 digits
of the record's UUID (DECISIONS.md)."""

import secrets
import uuid
from datetime import datetime

from app.core.local_time import LOCAL_TIME

PATIENT_ID_FORMAT = r"PT-[0-9]{4}-[0-9]{5}"
RECORD_ID_FORMAT = r"CR-[0-9]{5}"


def _get_number(record_id: uuid.UUID) -> str:
    return str(record_id)[-5:]


def new_record_id() -> uuid.UUID:
    """A random UUID whose last 5 characters are digits, so it can be shown as an ID."""
    digits = f"{secrets.randbelow(100_000):05d}"
    return uuid.UUID(uuid.uuid4().hex[:-5] + digits)


def format_patient_id(patient_id: uuid.UUID, created_at: datetime) -> str:
    """For example "PT-2026-00148"."""
    return f"PT-{created_at.astimezone(LOCAL_TIME).year}-{_get_number(patient_id)}"


def format_record_id(record_id: uuid.UUID) -> str:
    """A clinical record, for example "CR-00291" (CL-01)."""
    return f"CR-{_get_number(record_id)}"


def format_xray_id(xray_id: uuid.UUID) -> str:
    """For example "XR-00311"."""
    return f"XR-{_get_number(xray_id)}"


def format_request_id(request_id: uuid.UUID) -> str:
    """For example "REQ-12345". Ends each log entry about the request (DECISIONS.md, 6 Dec 2026)."""
    return f"REQ-{_get_number(request_id)}"
