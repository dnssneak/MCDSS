"""Registration email codes (DECISIONS.md). Supabase Auth makes the code, keeps it and checks it,
so MCDSS stores nothing about it. MCDSS sends the email itself, in the shared email layout."""

import json
import logging

from app.core.errors import AppError
from app.core.rate_limit import RateLimiter
from app.core.supabase import SupabaseUnavailable, call_supabase
from app.services.email_service import send_code_email

logger = logging.getLogger(__name__)

# Must match "Email OTP expiration" (600 seconds) in the Supabase dashboard.
CODE_MINUTES = 10
WRONG_CODE = "This code is wrong or has expired. Check it, or send a new code."

# One code a minute for each email, so the form cannot be used to flood an inbox.
limiter = RateLimiter(limit=1, seconds=60)


def send_code(email: str, full_name: str) -> None:
    if not limiter.allow(email):
        raise AppError(
            429,
            "CODE_SENT_RECENTLY",
            "A code was sent a moment ago. Wait a minute, then try again.",
        )
    # Creates the code for this email without Supabase sending anything.
    status, reply = _call("/auth/v1/admin/generate_link", {"type": "magiclink", "email": email})
    code = reply.get("email_otp") or reply.get("properties", {}).get("email_otp")
    if status != 200 or not code:
        logger.error("Supabase did not return a code: HTTP %s", status)
        raise _unavailable()
    if not send_code_email(email, full_name, code, CODE_MINUTES):
        raise _unavailable()


def check_code(email: str, code: str) -> None:
    status, _ = _call("/auth/v1/verify", {"type": "email", "email": email, "token": code})
    if status in (400, 401, 403, 404, 422):
        raise AppError(400, "WRONG_CODE", WRONG_CODE, fields={"code": WRONG_CODE})
    if status != 200:
        raise _unavailable()


def _unavailable() -> AppError:
    return AppError(
        503, "EMAIL_CODE_UNAVAILABLE", "The code could not be sent. Try again in a few minutes."
    )


def _call(path: str, body: dict) -> tuple[int, dict]:
    try:
        status, reply = call_supabase(
            path, data=json.dumps(body).encode(), content_type="application/json"
        )
    except SupabaseUnavailable as error:
        raise _unavailable() from error
    try:
        return status, json.loads(reply) if status == 200 else {}
    except ValueError as error:
        raise _unavailable() from error
