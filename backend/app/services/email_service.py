"""Sends email through Gmail (DECISIONS.md, D3), as HTML with a plain text version."""

import logging
import smtplib
from datetime import datetime
from email.message import EmailMessage

from app.core.config import get_settings
from app.core.local_time import format_date_time
from app.core.tokens import LIFETIMES, TokenType
from app.services.email_templates import LOGO, LOGO_ID, render

logger = logging.getLogger(__name__)

FOOTER = "\n\nThis is an automated message from MCDSS. Replies to this address are not read.\n"


def send_email(to: str, subject: str, text: str, html: str) -> None:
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
    message.set_content(text + FOOTER)  # for email apps that do not show HTML
    message.add_alternative(html, subtype="html")
    _, html_part = message.iter_parts()
    html_part.add_related(
        LOGO.read_bytes(),
        "image",
        "png",
        cid=f"<{LOGO_ID}>",
        filename=LOGO.name,
        disposition="inline",
    )
    try:
        with smtplib.SMTP_SSL("smtp.gmail.com", 465, timeout=20) as server:
            server.login(settings.gmail_address, password)
            server.send_message(message)
    except (OSError, smtplib.SMTPException) as error:
        logger.error("Email not sent: %s", type(error).__name__)


def send_reset_email(to: str, full_name: str, link: str) -> None:
    minutes = int(LIFETIMES[TokenType.RESET].total_seconds() // 60)
    values = {
        "full_name": full_name,
        "email": to,
        "reset_url": link,
        "expiry_minutes": str(minutes),
    }
    send_email(
        to,
        "Reset your MCDSS password",
        f"Dear {full_name},\n\n"
        f"We received a request to reset the password for your MCDSS account ({to}). "
        f"Set a new password here:\n{link}\n\n"
        f"This link works for {minutes} minutes and can only be used once. If it expires, you "
        "can request a new one from the sign-in page.\n\n"
        "If you didn't request this, you can ignore this email. Your password will not change.",
        render("password-reset.html", values),
    )


def send_approval_email(
    to: str, full_name: str, approved_by: str, approved_at: datetime
) -> None:
    values = {
        "full_name": full_name,
        "email": to,
        "approved_by": approved_by,
        "approved_at": format_date_time(approved_at),
        "sign_in_url": f"{get_settings().frontend_origin}/sign-in",
    }
    send_email(
        to,
        "Your MCDSS registration has been approved",
        f"Dear {full_name},\n\n"
        "The Head Radiologist has reviewed and approved your registration. Your MCDSS account "
        "is now active, and you can sign in with your email and the password you chose when "
        "registering.\n\n"
        f"Email: {to}\nRole: Radiologist\nApproved by: {approved_by}\n"
        f"Approved on: {values['approved_at']}\n\n"
        f"Sign in to MCDSS:\n{values['sign_in_url']}\n\n"
        "If you have trouble signing in, contact the Head Radiologist.",
        render("registration-approved.html", values),
    )


def send_rejection_email(
    to: str, full_name: str, reason: str, sent_at: datetime | None, reviewed_at: datetime
) -> None:
    values = {
        "full_name": full_name,
        "email": to,
        # Requests sent before dates were saved do not have one (DECISIONS.md).
        "submitted_at": format_date_time(sent_at) if sent_at else "Not recorded",
        "reviewed_at": format_date_time(reviewed_at),
        "rejection_reason": reason,
    }
    send_email(
        to,
        "Update on your MCDSS registration",
        f"Dear {full_name},\n\n"
        "The Head Radiologist has reviewed your registration request for MCDSS and was not "
        "able to approve it. You cannot sign in to MCDSS.\n\n"
        f"Email: {to}\nSubmitted on: {values['submitted_at']}\n"
        f"Reviewed on: {values['reviewed_at']}\n\n"
        f"Reason given:\n{reason}\n\n"
        "If you think this is a mistake, or your details have changed, please contact the Head "
        "Radiologist. They can still approve your request.",
        render("registration-rejected.html", values),
    )
