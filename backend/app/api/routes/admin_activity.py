"""Activity log, for the Head Radiologist. It is read-only (SFR-019, SFR-022)."""

import uuid
from datetime import date
from typing import Annotated

from fastapi import APIRouter, Depends, Query, Response

from app.api.deps import DbSession, require_head
from app.schemas.activity import (
    ActivityActionOut,
    ActivityOptionsOut,
    ActivityOut,
    ActivityPageOut,
    ActivityUserOut,
)
from app.services import activity_log_service
from app.services.activity_log_service import PAGE_SIZE, ActivityFilters
from app.services.activity_service import ActivityType

router = APIRouter(
    prefix="/admin/activity", tags=["admin"], dependencies=[Depends(require_head)]
)

# These limits keep dates within the range Python can handle.
MIN_DAY, MAX_DAY = date(2000, 1, 1), date(2999, 12, 31)


def read_filters(
    user: uuid.UUID | None = None,
    action: ActivityType | None = None,
    from_day: Annotated[date | None, Query(alias="from", ge=MIN_DAY, le=MAX_DAY)] = None,
    to_day: Annotated[date | None, Query(alias="to", ge=MIN_DAY, le=MAX_DAY)] = None,
) -> ActivityFilters:
    return ActivityFilters(user, action, from_day, to_day)


Filters = Annotated[ActivityFilters, Depends(read_filters)]


@router.get("")
def list_activity(
    session: DbSession, filters: Filters, page: Annotated[int, Query(ge=1, le=100_000)] = 1
) -> ActivityPageOut:
    entries = activity_log_service.get_entries(session, filters, page)
    return ActivityPageOut(
        entries=[ActivityOut.from_entry(entry, name) for entry, name in entries],
        total=activity_log_service.count_entries(session, filters),
        page_size=PAGE_SIZE,
    )


@router.get("/options")
def read_options(session: DbSession) -> ActivityOptionsOut:
    users = activity_log_service.list_users(session)
    return ActivityOptionsOut(
        users=[ActivityUserOut(user_id=user.user_id, full_name=user.full_name) for user in users],
        actions=[ActivityActionOut(action=action, label=action.label) for action in ActivityType],
    )


@router.get("/export.csv")
def export_csv(session: DbSession, filters: Filters) -> Response:
    """Every matching entry, not just one page."""
    text = activity_log_service.export_csv(session, filters)
    # utf-8-sig helps Excel read names that are not in English.
    return Response(text.encode("utf-8-sig"), media_type="text/csv; charset=utf-8")
