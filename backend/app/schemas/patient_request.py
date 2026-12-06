"""A patient's change requests, as the patient page shows them: Request update (PT-10), and the
banners while a request waits (PT-13) and after a rejection (PT-14)."""

import uuid
from datetime import datetime

from pydantic import BaseModel

from app.core.display_ids import format_xray_id
from app.models import ChangeRequest, RequestType
from app.schemas.change_request import ChangeRequestDetails, Decision, FieldChange
from app.schemas.patient import PatientIn, PatientRowOut
from app.schemas.reason import Reason


class UpdateRequestIn(PatientIn):
    """The patient's details as the radiologist wants them, and why (PT-10)."""

    reason: Reason


class PatientRequestOut(BaseModel):
    request_id: uuid.UUID
    request_type: RequestType
    changes: list[FieldChange]
    xray_display_id: str | None  # only for deleting a chest X-ray (XR-16)
    requested_by: str
    requested_at: datetime
    decision: Decision | None = None
    review_note: str | None = None

    @classmethod
    def from_request(
        cls, request: ChangeRequest, requested_by: str, decision: Decision | None = None
    ) -> "PatientRequestOut":
        details = ChangeRequestDetails.model_validate_json(request.details)
        return cls(
            request_id=request.request_id,
            request_type=request.request_type,
            changes=details.changes,
            xray_display_id=format_xray_id(details.xray_id) if details.xray_id else None,
            requested_by=requested_by,
            requested_at=request.requested_at,
            decision=decision,
            review_note=request.review_note,
        )


class PatientDetailOut(PatientRowOut):
    # The request waiting for the Head Radiologist (PT-13, and a note for the Head).
    pending_request: PatientRequestOut | None
    # The radiologist's latest request, if it was rejected (PT-14).
    rejected_request: PatientRequestOut | None
