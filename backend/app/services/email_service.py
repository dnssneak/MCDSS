"""Sends email through Gmail (DECISIONS.md, D3)."""

import logging
import smtplib
from email.message import EmailMessage

from app.core.config import get_settings

logger = logging.getLogger(__name__)


def send_email(to: str, subject: str, body: str) -> None:
    """Runs after the reply is sent, so a failure is logged (without the address or the body)."""
    settings = get_settings()
    password = settings.gmail_app_password.get_secret_value()
    if not settings.gmail_address or not password:
        logger.error("Email not sent: GMAIL_ADDRESS or GMAIL_APP_PASSWORD is missing in .env.")
        return

    message = EmailMessage()
    message["From"] = f"MCDSS <{settings.gmail_address}>"
    message["To"] = to
    message["Subject"] = subject
    message.set_content(body)
    try:
        with smtplib.SMTP_SSL("smtp.gmail.com", 465, timeout=20) as server:
            server.login(settings.gmail_address, password)
            server.send_message(message)
    except (OSError, smtplib.SMTPException) as error:
        logger.error("Email not sent: %s", type(error).__name__)


def send_reset_email(to: str, link: str) -> None:
    send_email(
        to,
        "Reset your MCDSS password",
        "We received a request to reset your MCDSS password.\n\n"
        f"Set a new password here:\n{link}\n\n"
        "The link works for 30 minutes and only once. "
        "If you did not ask for it, ignore this email and your password will stay the same.\n",
    )


def send_approval_email(to: str, full_name: str) -> None:
    send_email(
        to,
        "Your MCDSS registration is approved",
        f"Hello {full_name},\n\n"
        "The Head Radiologist has approved your registration. You can sign in now:\n"
        f"{get_settings().frontend_origin}/sign-in\n",
    )


def send_rejection_email(to: str, full_name: str, reason: str) -> None:
    send_email(
        to,
        "Your MCDSS registration was not approved",
        f"Hello {full_name},\n\n"
        "The Head Radiologist did not approve your registration.\n\n"
        f"Reason given: {reason}\n\n"
        "Contact the radiology department for help.\n",
    )
