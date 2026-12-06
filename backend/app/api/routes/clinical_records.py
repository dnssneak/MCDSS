"""A patient's clinical records (UC-06, SFR-005, figure 5.4.7). Viewing needs "View clinical
records"; adding and editing need "Add clinical records" (D21). There is no delete route."""

from fastapi import APIRouter, Depends

from app.api.deps import CurrentUser, DbSession, require_permission
from app.core.permissions import Action
from app.schemas.clinical_record import ClinicalRecordIn, ClinicalRecordOut
from app.services import clinical_record_service

router = APIRouter(prefix="/patients/{display_id}/clinical-records", tags=["clinical records"])
CanView = Depends(require_permission(Action.VIEW_CLINICAL_RECORDS))
CanAdd = Depends(require_permission(Action.ADD_CLINICAL_RECORDS))


@router.get("", dependencies=[CanView])
def read_records(display_id: str, user: CurrentUser, session: DbSession) -> list[ClinicalRecordOut]:
    rows = clinical_record_service.list_records(session, user, display_id)
    return [ClinicalRecordOut.from_record(*row) for row in rows]


@router.post("", status_code=201, dependencies=[CanAdd])
def add_record(
    display_id: str, details: ClinicalRecordIn, user: CurrentUser, session: DbSession
) -> ClinicalRecordOut:
    row = clinical_record_service.create_record(session, user, display_id, details)
    return ClinicalRecordOut.from_record(*row)


@router.get("/{record_id}", dependencies=[CanView])
def read_record(
    display_id: str, record_id: str, user: CurrentUser, session: DbSession
) -> ClinicalRecordOut:
    row = clinical_record_service.get_record(session, user, display_id, record_id)
    return ClinicalRecordOut.from_record(*row)


@router.put("/{record_id}", dependencies=[CanAdd])
def edit_record(
    display_id: str,
    record_id: str,
    details: ClinicalRecordIn,
    user: CurrentUser,
    session: DbSession,
) -> ClinicalRecordOut:
    row = clinical_record_service.update_record(session, user, display_id, record_id, details)
    return ClinicalRecordOut.from_record(*row)
