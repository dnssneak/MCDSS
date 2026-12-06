"""createRequest() (figure 5.4.5): a radiologist asks to update or delete one of their patients
(UC-05, PT-10, PT-11), or to delete one of its chest X-rays (XR-16). Nothing changes until the
Head Radiologist approves (DECISIONS.md)."""

import uuid

from sqlalchemy import String, cast, func, select
from sqlalchemy.orm import Session

from app.core.display_ids import format_patient_id, format_request_id, new_record_id
from app.core.errors import AppError
from app.models import AppUser, ChangeRequest, Patient, RequestStatus, RequestType, Role
from app.schemas.change_request import ChangeRequestDetails, FieldChange
from app.schemas.patient_request import UpdateRequestIn
from app.services.activity_service import ActivityType, record_activity
from app.services.patient_service import FIELD_NAMES, describe, get_row
from app.services.xray_view_service import find_xray


def _new_request_id(session: Session) -> uuid.UUID:
    """Picks new digits if the REQ- ID is already in use, as for patient IDs (DECISIONS.md)."""
    while True:
        request_id = new_record_id()
        number = str(request_id)[-5:]
        taken = session.scalar(
            select(func.count()).where(
                cast(ChangeRequest.request_id, String).endswith(number)
            )
        )
        if not taken:
            return request_id


def _get_patient(session: Session, user: AppUser, display_id: str) -> Patient:
    """Only the radiologist who added the patient can ask (UC-05), and only one request per
    patient can wait at a time (PT-13), whether it is about the patient or an X-ray. The Head
    Radiologist decides requests and does not send them."""
    if user.role == Role.HEAD_RADIOLOGIST:
        raise AppError(
            403, "HEAD_SENDS_NO_REQUESTS", "The Head Radiologist does not send change requests."
        )
    patient = get_row(session, user, display_id)[0]
    session.refresh(patient, with_for_update=True)  # two requests at once cannot both pass
    pending = session.scalar(
        select(func.count()).where(
            ChangeRequest.patient_id == patient.patient_id,
            ChangeRequest.status == RequestStatus.PENDING,
        )
    )
    if pending:
        raise AppError(
            409,
            "REQUEST_PENDING",
            "A request for this patient is already waiting for the Head Radiologist.",
        )
    return patient


def _save(
    session: Session,
    user: AppUser,
    patient: Patient,
    request_type: RequestType,
    reason: str,
    changes: list[FieldChange],
    xray_id: uuid.UUID | None = None,
) -> None:
    details = ChangeRequestDetails(
        patient_name=patient.patient_name,
        patient_display_id=format_patient_id(patient.patient_id, patient.created_at),
        changes=changes,
        xray_id=xray_id,
    )
    request = ChangeRequest(
        request_id=_new_request_id(session),
        request_type=request_type,
        details=details.model_dump_json(),
        reason=reason,
        status=RequestStatus.PENDING,
        requested_by=user.user_id,
        patient_id=patient.patient_id,
    )
    session.add(request)
    record_activity(
        session,
        user.user_id,
        ActivityType.SENT_CHANGE_REQUEST,
        f"{describe(patient)} · {format_request_id(request.request_id)}",
        patient.patient_id,
    )
    session.commit()


def request_update(
    session: Session, user: AppUser, display_id: str, details: UpdateRequestIn
) -> None:
    """PT-10. Keeps the old and new value of each field that changes, for AD-19."""
    patient = _get_patient(session, user, display_id)
    changes = [
        FieldChange(field=field, old=getattr(patient, field), new=getattr(details, field))
        for field in FIELD_NAMES
        if getattr(patient, field) != getattr(details, field)
    ]
    if not changes:
        raise AppError(422, "NO_CHANGES", "Change at least one detail.")
    _save(session, user, patient, RequestType.UPDATE_PATIENT, details.reason, changes)


def request_deletion(session: Session, user: AppUser, display_id: str, reason: str) -> None:
    """PT-11."""
    patient = _get_patient(session, user, display_id)
    _save(session, user, patient, RequestType.DELETE_PATIENT, reason, [])


def request_xray_deletion(
    session: Session, user: AppUser, display_id: str, xray_display_id: str, reason: str
) -> None:
    """XR-16. The X-ray stays until the Head Radiologist approves."""
    xray = find_xray(session, user, display_id, xray_display_id)[0]
    patient = _get_patient(session, user, display_id)
    _save(session, user, patient, RequestType.DELETE_CHEST_XRAY, reason, [], xray.xray_id)
