"""The Head Radiologist approves or rejects a change request (UC-05, AD-19 to AD-22). Each
decision is logged, ending with the request's ID, which is how MCDSS later shows who decided
and when (D19, DECISIONS.md 6 Dec 2026)."""

import uuid

from sqlalchemy.orm import Session

from app.core.display_ids import format_request_id
from app.core.errors import AppError
from app.models import AppUser, ChangeRequest, ChestXRay, Patient, RequestStatus, RequestType
from app.schemas.change_request import ChangeRequestDetails
from app.services import xray_storage
from app.services.activity_service import ActivityType, record_activity
from app.services.patient_service import describe, get_image_paths


def _get_pending(session: Session, request_id: uuid.UUID) -> ChangeRequest:
    """Locked, so the same request cannot be decided twice at once."""
    request = session.get(ChangeRequest, request_id, with_for_update=True)
    if request is None:
        raise AppError(404, "NOT_FOUND", "Change request not found.")
    if request.status != RequestStatus.PENDING:
        raise AppError(409, "ALREADY_DECIDED", "This request has already been decided.")
    return request


def approve(session: Session, head: AppUser, request_id: uuid.UUID) -> None:
    """Applies the requested change, hard-deletes the patient with their clinical records,
    chest X-rays and diagnoses (AD-20), or deletes one chest X-ray (XR-16). A patient or X-ray
    that is already gone can only be rejected (DECISIONS.md, 6 Dec 2026)."""
    request = _get_pending(session, request_id)
    details = ChangeRequestDetails.model_validate_json(request.details)
    patient = session.get(Patient, request.patient_id) if request.patient_id else None
    if patient is None:
        raise AppError(
            409, "PATIENT_DELETED", "This patient was deleted, so the request can only be rejected."
        )
    xray = None
    if request.request_type == RequestType.DELETE_CHEST_XRAY:
        xray = session.get(ChestXRay, (patient.patient_id, details.xray_id))
        if xray is None:
            raise AppError(
                409,
                "XRAY_DELETED",
                "This chest X-ray was deleted, so the request can only be rejected.",
            )
    request.status = RequestStatus.APPROVED
    record_activity(
        session,
        head.user_id,
        ActivityType.APPROVED_CHANGE_REQUEST,
        f"{describe(patient)} · {format_request_id(request.request_id)}",
        patient.patient_id,
    )
    paths = []
    if request.request_type == RequestType.UPDATE_PATIENT:
        for change in details.changes:
            setattr(patient, change.field, change.new)
    elif request.request_type == RequestType.DELETE_PATIENT:
        paths = get_image_paths(session, patient)
        session.flush()  # saves the entry before the patient is removed
        session.delete(patient)
    elif xray is not None:
        paths = [xray.image_path]
        session.delete(xray)
    session.commit()
    xray_storage.remove(*paths)  # after the commit, so a failed delete never loses an image


def reject(session: Session, head: AppUser, request_id: uuid.UUID, reason: str) -> None:
    """The record stays as it is. The radiologist sees the reason on the patient page (PT-14)."""
    request = _get_pending(session, request_id)
    details = ChangeRequestDetails.model_validate_json(request.details)
    request.status = RequestStatus.REJECTED
    request.review_note = reason
    record_activity(
        session,
        head.user_id,
        ActivityType.REJECTED_CHANGE_REQUEST,
        f"{details.patient_display_id} · {details.patient_name} · "
        f"{format_request_id(request.request_id)}",
        request.patient_id,
    )
    session.commit()
