"""Registration (UC-02, figure 5.4.2). Sending a registration is not logged (DECISIONS.md)."""

from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.core.errors import AppError
from app.core.security import hash_password
from app.models import AccountStatus, AppUser, ClinicianDashboard, Role
from app.schemas.auth import RegisterIn
from app.services.dashboard_service import update_pending_registrations
from app.services.status_reason import format_sent_at

LICENSE_TAKEN = "This licence number is already registered."


def check_can_register(session: Session, email: str, license_number: str) -> None:
    """One registration per email, and each licence number once (DECISIONS.md). Checked before a
    code is sent, so no one waits for a code that cannot be used."""
    if session.scalar(select(AppUser.user_id).where(AppUser.email == email)):
        raise _email_exists()
    if session.scalar(select(AppUser.user_id).where(AppUser.license_number == license_number)):
        raise _license_exists()


def register(session: Session, details: RegisterIn) -> None:
    """Runs once the email code is confirmed. The new account stays pending until the Head
    Radiologist approves it (SFR-001)."""
    user = AppUser(
        full_name=details.full_name,
        email=details.email,
        license_number=details.license_number,
        password_hash=hash_password(details.password),
        account_status=AccountStatus.PENDING,
        role=Role.RADIOLOGIST,
        status_reason=format_sent_at(),
    )
    session.add(user)
    try:
        session.flush()
    except IntegrityError as error:
        # The database's unique checks also stop two registrations at the same moment.
        session.rollback()
        constraint = getattr(getattr(error.orig, "diag", None), "constraint_name", "")
        raise (_license_exists() if "license" in (constraint or "") else _email_exists()) from error
    # ERD: every Radiologist has exactly one ClinicianDashboard.
    session.add(ClinicianDashboard(user_id=user.user_id))
    update_pending_registrations(session)
    session.commit()


def _email_exists() -> AppError:
    return AppError(409, "EMAIL_EXISTS", "An account already uses this email.")


def _license_exists() -> AppError:
    return AppError(
        409, "LICENSE_EXISTS", LICENSE_TAKEN, fields={"license_number": LICENSE_TAKEN}
    )
