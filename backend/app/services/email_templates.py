"""Fills in the HTML email templates in app/email_templates."""

import re
from html import escape
from pathlib import Path

FOLDER = Path(__file__).resolve().parents[1] / "email_templates"
LOGO = FOLDER / "mcdss-logo.png"
LOGO_ID = "mcdss-logo"  # the logo is attached, so it does not need a public web address
PLACEHOLDER = re.compile(r"\{\{(\w+)\}\}")


def render(template: str, values: dict[str, str]) -> str:
    """Users write some of the values, so they are escaped and never treated as HTML."""
    values = {**values, "logo_url": f"cid:{LOGO_ID}"}

    def fill(match: re.Match[str]) -> str:
        return escape(values[match[1]]).replace("\n", "<br>")

    # All at once, so a placeholder typed by a user is not filled in.
    return PLACEHOLDER.sub(fill, (FOLDER / template).read_text(encoding="utf-8"))
