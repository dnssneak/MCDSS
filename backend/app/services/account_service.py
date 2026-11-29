"""Registration (UC-02, figure 5.4.2). Sending a registration is not logged (DECISIONS.md)."""

from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.core.errors import AppError
from app.core.security import hash_password
from app.models import AccountStatus, AppUser, ClinicianDashboard, Role
from app.schemas.auth import RegisterIn
from app.services.dashboard_service import update_pending_registrations
from app.services.status_reason import format_sent_at


def register(session: Session, details: RegisterIn) -> None:
    """The new account stays pending until the Head Radiologist approves it (SFR-001)."""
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
        # Email is the only value that must be unique. The database check also stops two
        # registrations with the same email at the same moment.
        raise AppError(409, "EMAIL_EXISTS", "An account already uses this email.") from error
    # ERD: every Radiologist has exactly one ClinicianDashboard.
    session.add(ClinicianDashboard(user_id=user.user_id))
    update_pending_registrations(session)
    session.commit()
