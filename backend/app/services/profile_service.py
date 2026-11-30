"""The user's own profile (SFR-003): viewProfile() and updateProfile() in the class diagram."""

import uuid
from datetime import datetime

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models import AppUser, ClinicianDashboard


def get_last_active(session: Session, user_id: uuid.UUID) -> datetime | None:
    """The last sign-in or dashboard visit (DECISIONS.md)."""
    return session.scalar(
        select(ClinicianDashboard.last_accessed).where(ClinicianDashboard.user_id == user_id)
    )


def update_profile(session: Session, user: AppUser, full_name: str, phone: str) -> None:
    """Changes to a user's own profile are not logged (DECISIONS.md)."""
    user.full_name = full_name
    user.phone = phone or None
    session.commit()
