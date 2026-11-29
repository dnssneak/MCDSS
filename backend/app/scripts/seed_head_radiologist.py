"""Adds the first Head Radiologist, using the HEAD_* values in .env (DECISIONS.md, D4).

Run from backend/: python -m app.scripts.seed_head_radiologist
"""

from datetime import UTC, datetime

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.config import HeadSettings
from app.core.security import hash_password
from app.db.session import get_engine
from app.models import (
    AccessControl,
    AccountStatus,
    AdminDashboard,
    AppUser,
    ClinicianDashboard,
    Permission,
    Role,
)


def seed_head(session: Session, head: HeadSettings) -> bool:
    """Returns False, and changes nothing, if a Head Radiologist already exists."""
    if session.scalar(select(AppUser).where(AppUser.role == Role.HEAD_RADIOLOGIST)):
        return False

    user = AppUser(
        full_name=head.full_name,
        email=head.email.lower(),
        password_hash=hash_password(head.password.get_secret_value()),
        account_status=AccountStatus.APPROVED,
        role=Role.HEAD_RADIOLOGIST,
        license_number=head.license_number,
        approved_at=datetime.now(UTC),
    )
    # Figure 5.4.1 checks a permission at sign-in, and the ERD needs at least one per user.
    access = AccessControl(
        role=Role.HEAD_RADIOLOGIST, resource="DASHBOARD", action="ACCESS_DASHBOARD"
    )
    session.add_all([user, access])
    session.flush()
    session.add_all(
        [
            Permission(user_id=user.user_id, permission_id=access.permission_id, is_allowed=True),
            # A HeadRadiologist is a Radiologist, so they have both dashboards.
            ClinicianDashboard(user_id=user.user_id),
            AdminDashboard(user_id=user.user_id, pending_registrations=0),
        ]
    )
    session.commit()
    return True


def main() -> None:
    with Session(get_engine()) as session:
        created = seed_head(session, HeadSettings())
    print("Head Radiologist added." if created else "A Head Radiologist already exists.")


if __name__ == "__main__":
    main()
