"""A patient's chest X-rays (UC-07, SFR-006, SFR-008, figure 5.4.6 up to storage): upload,
list, viewer, image and preview, and asking for one to be deleted (XR-16)."""

from fastapi import APIRouter, Depends, Response, UploadFile

from app.api.deps import CurrentUser, DbSession, require_permission
from app.core.permissions import Action
from app.schemas.chest_xray import ChestXRayItem, ChestXRayOut
from app.schemas.reason import ReasonIn
from app.services import change_request_send_service, xray_service, xray_view_service
from app.services.xray_checks import MAX_BYTES, check_size

router = APIRouter(prefix="/patients/{display_id}/chest-xrays", tags=["chest X-rays"])
CanView = Depends(require_permission(Action.VIEW_CHEST_XRAYS))
CanUpload = Depends(require_permission(Action.UPLOAD_CHEST_XRAYS))
CanRequestDeletion = Depends(require_permission(Action.REQUEST_CHEST_XRAY_DELETIONS))
# Images stay in this browser's cache only, never in a shared one.
PRIVATE_CACHE = {"Cache-Control": "private, max-age=86400"}


@router.get("", dependencies=[CanView])
def read_xrays(display_id: str, user: CurrentUser, session: DbSession) -> list[ChestXRayItem]:
    rows = xray_view_service.list_xrays(session, user, display_id)
    return [ChestXRayItem.from_row(row) for row in rows]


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
    return ChestXRayOut.from_upload(xray, file_name, len(data), checked, user.full_name)


@router.get("/{xray_id}", dependencies=[CanView])
def view_xray(
    display_id: str, xray_id: str, user: CurrentUser, session: DbSession
) -> ChestXRayOut:
    row, _, dimensions = xray_view_service.view_xray(session, user, display_id, xray_id)
    return ChestXRayOut.from_view(row, dimensions)


@router.get("/{xray_id}/image", dependencies=[CanView])
def read_image(display_id: str, xray_id: str, user: CurrentUser, session: DbSession) -> Response:
    data, media_type = xray_view_service.get_image(session, user, display_id, xray_id)
    return Response(data, media_type=media_type, headers=PRIVATE_CACHE)


@router.get("/{xray_id}/thumbnail", dependencies=[CanView])
def read_thumbnail(
    display_id: str, xray_id: str, user: CurrentUser, session: DbSession
) -> Response:
    data = xray_view_service.get_thumbnail(session, user, display_id, xray_id)
    return Response(data, media_type="image/jpeg", headers=PRIVATE_CACHE)


@router.post("/{xray_id}/deletion-requests", status_code=204, dependencies=[CanRequestDeletion])
def request_deletion(
    display_id: str, xray_id: str, body: ReasonIn, user: CurrentUser, session: DbSession
) -> None:
    change_request_send_service.request_xray_deletion(
        session, user, display_id, xray_id, body.reason
    )
