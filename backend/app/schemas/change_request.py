"""Change requests, and what is saved as JSON in ChangeRequest.details (DECISIONS.md)."""

import uuid
from datetime import datetime
from typing import Literal

from pydantic import BaseModel

from app.core.display_ids import format_xray_id
from app.models import ChangeRequest, RequestStatus, RequestType


class FieldChange(BaseModel):
    field: Literal["patient_name", "age", "gender"]
    old: str | int
    new: str | int


class ChangeRequestDetails(BaseModel):
    """Keeps the patient's name and ID, because patient_id is empty after a hard delete."""

    patient_name: str
    patient_display_id: str
    changes: list[FieldChange] = []  # only for an update
    xray_id: uuid.UUID | None = None  # only for deleting a chest X-ray


class ChangeRequestOut(BaseModel):
    request_id: uuid.UUID
    request_type: RequestType
    status: RequestStatus
    patient_name: str
    xray_display_id: str | None
    changes: list[FieldChange]
    reason: str | None
    requested_at: datetime

    @classmethod
    def from_request(cls, request: ChangeRequest) -> "ChangeRequestOut":
        details = ChangeRequestDetails.model_validate_json(request.details)
        return cls(
            request_id=request.request_id,
            request_type=request.request_type,
            status=request.status,
            patient_name=details.patient_name,
            xray_display_id=format_xray_id(details.xray_id) if details.xray_id else None,
            changes=details.changes,
            reason=request.reason,
            requested_at=request.requested_at,
        )
