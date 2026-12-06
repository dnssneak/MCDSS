"""Uploading a patient's chest X-ray (UC-07, SFR-006, figure 5.4.6 up to storage). Needs
"Upload chest X-rays"."""

from fastapi import APIRouter, Depends, UploadFile

from app.api.deps import CurrentUser, DbSession, require_permission
from app.core.permissions import Action
from app.schemas.chest_xray import ChestXRayOut
from app.services import xray_service
from app.services.xray_checks import MAX_BYTES, check_size

router = APIRouter(prefix="/patients/{display_id}/chest-xrays", tags=["chest X-rays"])
CanUpload = Depends(require_permission(Action.UPLOAD_CHEST_XRAYS))


@router.post("", status_code=201, dependencies=[CanUpload])
def upload_xray(
    display_id: str, file: UploadFile, user: CurrentUser, session: DbSession
) -> ChestXRayOut:
    # A file that is too large is refused before it is read into memory (XR-07).
    if file.size is not None:
        check_size(file.size)
    data = file.file.read(MAX_BYTES + 1)
    file_name = xray_service.clean_file_name(file.filename)
    xray, _, checked = xray_service.upload_xray(session, user, display_id, file_name, data)
    return ChestXRayOut.from_upload(xray, file_name, len(data), checked)
