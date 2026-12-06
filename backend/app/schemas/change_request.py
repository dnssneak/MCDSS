"""Change requests, and what is saved as JSON in ChangeRequest.details (DECISIONS.md)."""

import uuid
from datetime import datetime
from typing import Literal

from pydantic import BaseModel

from app.core.display_ids import format_xray_id
from app.models import ChangeRequest, Patient, RequestStatus, RequestType


# The patient's details that an update request can change.
PATIENT_FIELDS = ("patient_name", "age", "gender")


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


class Decision(BaseModel):
    """Who approved or rejected a request, and when, from its activity log entry (D19)."""

    decided_by: str
    decided_at: datetime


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


class ReviewRequestOut(BaseModel):
    """One request on the Change requests page and its panel (AD-17, AD-19, AD-20)."""

    request_id: uuid.UUID
    request_type: RequestType
    status: RequestStatus
    patient_name: str
    patient_display_id: str
    # The patient's details now, for "Current" on AD-19. None once the patient is deleted.
    current: dict[str, str | int] | None
    record_count: int
    xray_count: int
    changes: list[FieldChange]
    xray_display_id: str | None  # only for deleting a chest X-ray (XR-16)
    reason: str | None
    requested_by: str
    requested_at: datetime
    decision: Decision | None
    review_note: str | None

    @classmethod
    def from_row(
        cls,
        request: ChangeRequest,
        requested_by: str,
        patient: Patient | None,
        counts: tuple[int, int],
        decision: Decision | None,
    ) -> "ReviewRequestOut":
        details = ChangeRequestDetails.model_validate_json(request.details)
        current = None
        if patient:
            current = {field: getattr(patient, field) for field in PATIENT_FIELDS}
        return cls(
            request_id=request.request_id,
            request_type=request.request_type,
            status=request.status,
            patient_name=details.patient_name,
            patient_display_id=details.patient_display_id,
            current=current,
            record_count=counts[0],
            xray_count=counts[1],
            changes=details.changes,
            xray_display_id=format_xray_id(details.xray_id) if details.xray_id else None,
            reason=request.reason,
            requested_by=requested_by,
            requested_at=request.requested_at,
            decision=decision,
            review_note=request.review_note,
        )
