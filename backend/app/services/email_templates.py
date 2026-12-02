"""Builds every email from one base layout (email_templates/base.html) and the email's own content
file, with a plain text version written the same way, so all emails look and read alike."""

import re
from html import escape
from pathlib import Path

from app.core.config import get_settings

FOLDER = Path(__file__).resolve().parents[1] / "email_templates"
LOGO = FOLDER / "mcdss-logo.png"
# The same PNG, in the public "email-assets" bucket of the team's Supabase project. A public HTTPS
# address shows in Gmail and Outlook without being listed as an attachment (DECISIONS.md).
HOSTED_LOGO = "/storage/v1/object/public/email-assets/mcdss-logo.png"
LOGO_ID = "mcdss-logo"  # only used if there is no Supabase address: the logo is then attached
PLACEHOLDER = re.compile(r"\{\{(\w+)\}\}")

SIGN_OFF = "Regards,\nMCDSS"
FOOTER = (
    "MCDSS - Clinical Decision Support\n"
    "This is an automated message. Replies to this address are not read. For help with your "
    "account, contact the Head Radiologist."
)


def render(content: str, subject: str, preheader: str, values: dict[str, str]) -> str:
    """Users write some of the values, so they are escaped and never treated as HTML."""
    body = _fill((FOLDER / content).read_text(encoding="utf-8"), values)
    page = {"subject": subject, "preheader": preheader, "logo_url": get_logo_url()}
    base = (FOLDER / "base.html").read_text(encoding="utf-8")
    return _fill(base, page, trusted={"content": body})


def get_logo_url() -> str:
    supabase_url = get_settings().supabase_url.rstrip("/")
    return supabase_url + HOSTED_LOGO if supabase_url else f"cid:{LOGO_ID}"


def plain_text(full_name: str, *paragraphs: str) -> str:
    """The plain text version, for email apps that do not show HTML."""
    return "\n\n".join([f"Dear {full_name},", *paragraphs, SIGN_OFF, "---", FOOTER]) + "\n"


def _fill(template: str, values: dict[str, str], trusted: dict[str, str] | None = None) -> str:
    trusted = trusted or {}

    def fill(match: re.Match[str]) -> str:
        name = match[1]
        if name in trusted:
            return trusted[name]
        return escape(values[name]).replace("\n", "<br>")

    # All at once, so a placeholder typed by a user is not filled in.
    return PLACEHOLDER.sub(fill, template)
