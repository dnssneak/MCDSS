"""Registration (UC-02, figure 5.4.2) and the Head Radiologist's list of registrations (UC-04)."""

from collections.abc import Sequence

from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.core.errors import AppError
from app.core.security import hash_password
from app.models import AccountStatus, AppUser, ClinicianDashboard, Role
from app.schemas.auth import RegisterIn


def register(session: Session, details: RegisterIn) -> None:
    """The new account stays pending until the Head Radiologist approves it (SFR-001)."""
    user = AppUser(
        full_name=details.full_name,
        email=details.email,
        license_number=details.license_number,
        password_hash=hash_password(details.password),
        account_status=AccountStatus.PENDING,
        role=Role.RADIOLOGIST,
    )
    session.add(user)
    try:
        session.flush()
    except IntegrityError as error:
        # Email is the only value that must be unique. The database check also stops two
        # registrations with the same email at the same moment.
        raise AppError(409, "EMAIL_EXISTS", "An account already uses this email.") from error
    # ERD: every Radiologist has exactly one ClinicianDashboard.
    session.add(ClinicianDashboard(user_id=user.user_id))
    session.commit()


def list_registrations(session: Session, status: AccountStatus) -> Sequence[AppUser]:
    return session.scalars(
        select(AppUser)
        .where(AppUser.role == Role.RADIOLOGIST, AppUser.account_status == status)
        .order_by(AppUser.full_name)
    ).all()
