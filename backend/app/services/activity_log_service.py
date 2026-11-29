"""Reads the activity log (SFR-019): ActivityLog.getActivityHistory() in the class diagram."""

import csv
import io
import uuid
from collections.abc import Sequence
from dataclasses import dataclass
from datetime import date, timedelta

from sqlalchemy import Select, func, select
from sqlalchemy.orm import Session

from app.core.local_time import format_date_time, get_start_of_day
from app.models import AccountStatus, ActivityLog, AppUser
from app.services.activity_service import ActivityType

PAGE_SIZE = 25


@dataclass
class ActivityFilters:
    user_id: uuid.UUID | None = None
    action: ActivityType | None = None
    from_day: date | None = None
    to_day: date | None = None  # included


Entry = tuple[ActivityLog, str]  # the entry, and the name of the user who did it


def _build_query(filters: ActivityFilters) -> Select[Entry]:
    query = select(ActivityLog, AppUser.full_name).join(
        AppUser, AppUser.user_id == ActivityLog.user_id
    )
    if filters.user_id:
        query = query.where(ActivityLog.user_id == filters.user_id)
    if filters.action:
        query = query.where(ActivityLog.activity_type == filters.action)
    if filters.from_day:
        query = query.where(
            ActivityLog.activity_timestamp >= get_start_of_day(filters.from_day)
        )
    if filters.to_day:
        next_day = get_start_of_day(filters.to_day + timedelta(days=1))
        query = query.where(ActivityLog.activity_timestamp < next_day)
    return query


def _newest_first(query: Select[Entry]) -> Select[Entry]:
    # The ID keeps the order the same between pages when two entries have the same time.
    return query.order_by(ActivityLog.activity_timestamp.desc(), ActivityLog.log_id)


def count_entries(session: Session, filters: ActivityFilters) -> int:
    return session.scalar(select(func.count()).select_from(_build_query(filters).subquery()))


def get_entries(
    session: Session, filters: ActivityFilters, page: int = 1, size: int = PAGE_SIZE
) -> Sequence[Entry]:
    query = _newest_first(_build_query(filters)).limit(size).offset((page - 1) * size)
    return session.execute(query).all()


def list_users(session: Session) -> Sequence[AppUser]:
    """Everyone who could be in the log. Pending and rejected accounts cannot sign in."""
    return session.scalars(
        select(AppUser)
        .where(AppUser.account_status.in_([AccountStatus.APPROVED, AccountStatus.SUSPENDED]))
        .order_by(AppUser.full_name)
    ).all()


def export_csv(session: Session, filters: ActivityFilters) -> str:
    output = io.StringIO()
    writer = csv.writer(output)
    writer.writerow(["Time", "Radiologist", "Action", "Record"])
    for entry, full_name in session.execute(_newest_first(_build_query(filters))):
        writer.writerow(
            [
                format_date_time(entry.activity_timestamp),
                _make_safe(full_name),
                ActivityType(entry.activity_type).label,
                _make_safe(entry.details),
            ]
        )
    return output.getvalue()


def _make_safe(text: str) -> str:
    """Users choose their own names, so stop Excel from running one as a formula."""
    return f"'{text}" if text.startswith(("=", "+", "-", "@", "\t", "\r")) else text
