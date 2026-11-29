"""Keeps AdminDashboard.pendingRegistrations correct (SFR-020)."""

import uuid

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.models import AccountStatus, AdminDashboard, AppUser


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


def get_pending_registrations(session: Session, user_id: uuid.UUID) -> int:
    return session.scalars(
        select(AdminDashboard.pending_registrations).where(AdminDashboard.user_id == user_id)
    ).one()
