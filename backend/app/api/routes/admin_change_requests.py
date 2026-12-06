"""Change requests, for the Head Radiologist (UC-05, AD-17 to AD-22)."""

import uuid

from fastapi import APIRouter, Depends

from app.api.deps import CurrentHead, DbSession, require_head
from app.models import RequestStatus
from app.schemas.change_request import ReviewRequestOut
from app.schemas.reason import ReasonIn
from app.services import change_request_review_service, change_request_service

router = APIRouter(
    prefix="/admin/change-requests", tags=["admin"], dependencies=[Depends(require_head)]
)


@router.get("")
def list_requests(
    session: DbSession, status: RequestStatus = RequestStatus.PENDING
) -> list[ReviewRequestOut]:
    rows = change_request_service.list_for_review(session, status)
    decisions = change_request_service.get_decisions(
        session, [request.request_id for request, *_ in rows]
    )
    return [
        ReviewRequestOut.from_row(
            request, requested_by, patient, (records, xrays), decisions.get(request.request_id)
        )
        for request, requested_by, patient, records, xrays in rows
    ]


@router.post("/{request_id}/approve", status_code=204)
def approve(request_id: uuid.UUID, head: CurrentHead, session: DbSession) -> None:
    change_request_review_service.approve(session, head, request_id)


@router.post("/{request_id}/reject", status_code=204)
def reject(request_id: uuid.UUID, body: ReasonIn, head: CurrentHead, session: DbSession) -> None:
    change_request_review_service.reject(session, head, request_id, body.reason)
