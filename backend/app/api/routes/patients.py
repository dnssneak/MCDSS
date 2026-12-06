"""Patients (UC-05, SFR-004, figure 5.4.5). Radiologists add and view their own patients and send
change requests for them; the Head Radiologist sees all of them and edits or deletes directly
(DECISIONS.md)."""

from typing import Annotated

from fastapi import APIRouter, Depends, Query

from app.api.deps import CurrentHead, CurrentUser, DbSession, require_permission
from app.core.display_ids import format_patient_id
from app.core.permissions import Action
from app.schemas.patient import (
    Gender,
    HistoryEventOut,
    NewPatientIn,
    PatientIn,
    PatientPageOut,
    PatientRowOut,
)
from app.schemas.patient_request import PatientDetailOut, PatientRequestOut, UpdateRequestIn
from app.schemas.reason import ReasonIn
from app.services import change_request_send_service, change_request_service, patient_service
from app.services.activity_service import split_record
from app.services.patient_query_service import PAGE_SIZE, PatientSort, Row, list_patients

router = APIRouter(prefix="/patients", tags=["patients"])
CanView = Depends(require_permission(Action.VIEW_PATIENTS))


def _to_row(row: Row) -> PatientRowOut:
    patient, added_by, record_count, xray_count = row
    return PatientRowOut(
        patient_id=patient.patient_id,
        display_id=format_patient_id(patient.patient_id, patient.created_at),
        patient_name=patient.patient_name,
        age=patient.age,
        gender=patient.gender,
        created_at=patient.created_at,
        added_by=added_by,
        record_count=record_count,
        xray_count=xray_count,
    )


@router.get("", dependencies=[CanView])
def read_patients(
    user: CurrentUser,
    session: DbSession,
    search: Annotated[str, Query(max_length=100)] = "",
    gender: Gender | None = None,
    sort: PatientSort = PatientSort.NEWEST,
    page: Annotated[int, Query(ge=1)] = 1,
) -> PatientPageOut:
    rows, total, overall = list_patients(
        session, user, " ".join(search.split()), gender, sort, page
    )
    return PatientPageOut(
        patients=[_to_row(row) for row in rows],
        total=total,
        overall=overall,
        page=page,
        page_size=PAGE_SIZE,
    )


@router.post(
    "", status_code=201, dependencies=[Depends(require_permission(Action.ADD_PATIENTS))]
)
def add_patient(details: NewPatientIn, user: CurrentUser, session: DbSession) -> PatientRowOut:
    patient = patient_service.create_patient(session, user, details, details.allow_duplicate)
    return _to_row((patient, user.full_name, 0, 0))


@router.get("/{display_id}", dependencies=[CanView])
def read_patient(
    display_id: str, user: CurrentUser, session: DbSession, view: bool = False
) -> PatientDetailOut:
    """With the patient's change requests, for the PT-13 and PT-14 banners. `view` is set only
    when the patient's own page opens (viewPatient(), figure 5.4.5); other pages, such as the
    upload page and the X-ray viewer, load the patient without logging a view."""
    row = patient_service.view_patient(session, user, display_id, view)
    pending, rejected = change_request_service.get_patient_requests(session, user, row[0])
    decision = None
    if rejected:
        decision = change_request_service.get_decisions(session, [rejected[0].request_id]).get(
            rejected[0].request_id
        )
    return PatientDetailOut(
        **_to_row(row).model_dump(),
        pending_request=PatientRequestOut.from_request(*pending) if pending else None,
        rejected_request=PatientRequestOut.from_request(*rejected, decision) if rejected else None,
    )


@router.get("/{display_id}/history", dependencies=[CanView])
def read_history(
    display_id: str, user: CurrentUser, session: DbSession
) -> list[HistoryEventOut]:
    return [
        HistoryEventOut(
            log_id=entry.log_id,
            action=entry.activity_type,
            time=entry.activity_timestamp,
            full_name=full_name,
            record=split_record(entry.details)[0],
        )
        for entry, full_name in patient_service.get_history(session, user, display_id)
    ]


@router.post(
    "/{display_id}/update-requests",
    status_code=204,
    dependencies=[Depends(require_permission(Action.REQUEST_PATIENT_UPDATES))],
)
def request_update(
    display_id: str, details: UpdateRequestIn, user: CurrentUser, session: DbSession
) -> None:
    change_request_send_service.request_update(session, user, display_id, details)


@router.post(
    "/{display_id}/deletion-requests",
    status_code=204,
    dependencies=[Depends(require_permission(Action.REQUEST_PATIENT_DELETIONS))],
)
def request_deletion(
    display_id: str, body: ReasonIn, user: CurrentUser, session: DbSession
) -> None:
    change_request_send_service.request_deletion(session, user, display_id, body.reason)


@router.put("/{display_id}", status_code=204)
def edit_patient(
    display_id: str, details: PatientIn, head: CurrentHead, session: DbSession
) -> None:
    patient_service.update_patient(session, head, display_id, details)


@router.delete("/{display_id}", status_code=204)
def delete_patient(display_id: str, head: CurrentHead, session: DbSession) -> None:
    patient_service.delete_patient(session, head, display_id)
