"""Reads change requests (figure 5.4.5). Radiologists send them, and the Head decides."""

import uuid
from collections.abc import Sequence

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.models import AppUser, ChangeRequest, RequestStatus


def count_pending(session: Session, requested_by: uuid.UUID) -> int:
    return session.scalar(
        select(func.count()).where(
            ChangeRequest.status == RequestStatus.PENDING,
            ChangeRequest.requested_by == requested_by,
        )
    )


def get_recent_requests(
    session: Session, requested_by: uuid.UUID, limit: int
) -> Sequence[ChangeRequest]:
    return session.scalars(
        select(ChangeRequest)
        .where(ChangeRequest.requested_by == requested_by)
        .order_by(ChangeRequest.requested_at.desc(), ChangeRequest.request_id)
        .limit(limit)
    ).all()


def get_pending_requests(
    session: Session, limit: int
) -> Sequence[tuple[ChangeRequest, str]]:
    """Each request, newest first, with the name of the radiologist who sent it."""
    return session.execute(
        select(ChangeRequest, AppUser.full_name)
        .join(AppUser, AppUser.user_id == ChangeRequest.requested_by)
        .where(ChangeRequest.status == RequestStatus.PENDING)
        .order_by(ChangeRequest.requested_at.desc(), ChangeRequest.request_id)
        .limit(limit)
    ).all()
