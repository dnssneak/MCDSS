"""Sends every MCDSS email through Gmail (DECISIONS.md, D3): the shared HTML layout with the
hosted logo, and a plain text version. The four emails are listed in DECISIONS.md."""

import logging
import smtplib
from datetime import datetime
from email.message import EmailMessage

from app.core.config import get_settings
from app.core.local_time import format_date_time
from app.core.tokens import LIFETIMES, TokenType
from app.services.email_templates import LOGO, LOGO_ID, get_logo_url, plain_text, render

logger = logging.getLogger(__name__)


def send_email(to: str, subject: str, text: str, html: str) -> bool:
    """Returns False if it could not be sent. Failures are logged without the address or body."""
    settings = get_settings()
    password = settings.gmail_app_password.get_secret_value()
    if not settings.gmail_address or not password:
        logger.error("Email not sent: GMAIL_ADDRESS or GMAIL_APP_PASSWORD is missing in .env.")
        return False

    message = EmailMessage()
    message["From"] = f"MCDSS <{settings.gmail_address}>"
    message["To"] = to
    message["Subject"] = subject
    message.set_content(text)  # for email apps that do not show HTML
    message.add_alternative(html, subtype="html")
    if get_logo_url().startswith("cid:"):
        # Fallback: attached inline with a matching Content-ID and no file name.
        _, html_part = message.iter_parts()
        html_part.add_related(
            LOGO.read_bytes(), "image", "png", cid=f"<{LOGO_ID}>", disposition="inline"
        )
    try:
        with smtplib.SMTP_SSL("smtp.gmail.com", 465, timeout=20) as server:
            server.login(settings.gmail_address, password)
            server.send_message(message)
    except (OSError, smtplib.SMTPException) as error:
        logger.error("Email not sent: %s", type(error).__name__)
        return False
    return True


def send_code_email(to: str, full_name: str, code: str, minutes: int) -> bool:
    """The registration code. Supabase makes and checks it; MCDSS only sends it."""
    subject = "Your MCDSS verification code"
    values = {"full_name": full_name, "email": to, "code": code, "expiry_minutes": str(minutes)}
    text = plain_text(
        full_name,
        f"Enter this code on the MCDSS registration page to confirm {to}. Your request goes to "
        "the Head Radiologist once your email is confirmed.",
        f"Your verification code: {code}",
        f"This code expires in {minutes} minutes.",
        "If you didn't try to register for MCDSS, ignore this email. No account is created "
        "without this code.",
    )
    preheader = f"Your code is {code}. It expires in {minutes} minutes."
    return send_email(to, subject, text, render("email-code.html", subject, preheader, values))


def send_reset_email(to: str, full_name: str, link: str) -> None:
    subject = "Reset your MCDSS password"
    minutes = int(LIFETIMES[TokenType.RESET].total_seconds() // 60)
    values = {
        "full_name": full_name,
        "email": to,
        "reset_url": link,
        "expiry_minutes": str(minutes),
    }
    text = plain_text(
        full_name,
        f"We received a request to reset the password for your MCDSS account ({to}). Set a new "
        f"password here:\n{link}",
        f"This link expires in {minutes} minutes and works only once. If it expires, request a "
        "new one from the sign-in page.",
        "If you didn't ask to reset your password, ignore this email. Your password will not "
        "change.",
    )
    preheader = f"Set a new password. The link expires in {minutes} minutes."
    send_email(to, subject, text, render("password-reset.html", subject, preheader, values))


def send_approval_email(to: str, full_name: str, approved_by: str, approved_at: datetime) -> None:
    subject = "Your MCDSS registration has been approved"
    values = {
        "full_name": full_name,
        "email": to,
        "approved_by": approved_by,
        "approved_at": format_date_time(approved_at),
        "sign_in_url": f"{get_settings().frontend_origin}/sign-in",
    }
    text = plain_text(
        full_name,
        "The Head Radiologist has approved your registration. Your MCDSS account is now active, "
        "and you can sign in with your email and the password you chose when registering.",
        f"Email: {to}\nRole: Radiologist\nApproved by: {approved_by}\n"
        f"Approved on: {values['approved_at']}",
        f"Sign in to MCDSS:\n{values['sign_in_url']}",
        "If you didn't register for MCDSS, contact the Head Radiologist.",
    )
    preheader = "Your account is active. You can sign in now."
    send_email(to, subject, text, render("registration-approved.html", subject, preheader, values))


def send_rejection_email(
    to: str, full_name: str, reason: str, sent_at: datetime | None, reviewed_at: datetime
) -> None:
    subject = "Update on your MCDSS registration"
    values = {
        "full_name": full_name,
        "email": to,
        # Requests sent before dates were saved do not have one (DECISIONS.md).
        "submitted_at": format_date_time(sent_at) if sent_at else "Not recorded",
        "reviewed_at": format_date_time(reviewed_at),
        "rejection_reason": reason,
    }
    text = plain_text(
        full_name,
        "The Head Radiologist has reviewed your registration request and was not able to "
        "approve it. You cannot sign in to MCDSS.",
        f"Email: {to}\nSubmitted on: {values['submitted_at']}\n"
        f"Reviewed on: {values['reviewed_at']}",
        f"Reason given:\n{reason}",
        "If you think this is a mistake, or your details have changed, contact the Head "
        "Radiologist. They can still approve your request.",
    )
    preheader = "The Head Radiologist has reviewed your registration request."
    send_email(to, subject, text, render("registration-rejected.html", subject, preheader, values))
