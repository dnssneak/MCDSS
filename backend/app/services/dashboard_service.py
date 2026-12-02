"""Saves the dashboard values: pendingRegistrations and lastAccessed."""

import uuid
from datetime import UTC, datetime

from sqlalchemy import func, select, update
from sqlalchemy.orm import Session

from app.models import AccountStatus, AdminDashboard, AppUser, ClinicianDashboard


def update_pending_registrations(session: Session) -> None:
    """Call before committing any change to the number of pending accounts."""
    session.flush()
    # Locked before counting, so two changes at the same moment cannot save an old count.
    dashboards = session.scalars(
        select(AdminDashboard).order_by(AdminDashboard.dashboard_id).with_for_update()
    ).all()
    pending = session.scalar(
        select(func.count())
        .select_from(AppUser)
        .where(AppUser.account_status == AccountStatus.PENDING)
    )
    for dashboard in dashboards:
        dashboard.pending_registrations = pending


def has_visited(session: Session, user_id: uuid.UUID) -> bool:
    """False only before a radiologist's first sign-in, because every sign-in records a visit."""
    return (
        session.scalar(
            select(ClinicianDashboard.last_accessed).where(ClinicianDashboard.user_id == user_id)
        )
        is not None
    )


def record_visit(session: Session, user_id: uuid.UUID) -> None:
    """Saved at each sign-in and dashboard visit, and shown as "Last active" (DECISIONS.md)."""
    session.execute(
        update(ClinicianDashboard)
        .where(ClinicianDashboard.user_id == user_id)
        .values(last_accessed=datetime.now(UTC))
    )
    session.commit()
