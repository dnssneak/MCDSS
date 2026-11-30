"""Text fields shared by several forms."""

import re
from typing import Annotated

from pydantic import AfterValidator, StringConstraints

RequiredText = Annotated[
    str, StringConstraints(strip_whitespace=True, min_length=1, max_length=100)
]


def _check_phone(phone: str) -> str:
    """Must match getPhoneError() in frontend/src/lib/validators.js."""
    digits = re.sub(r"[^0-9]", "", phone)
    if phone and not (re.fullmatch(r"\+?[0-9 -]+", phone) and 7 <= len(digits) <= 15):
        raise ValueError("Enter 7 to 15 digits, for example 0300 1234567.")
    return phone


# Can be empty (DECISIONS.md).
Phone = Annotated[
    str,
    StringConstraints(strip_whitespace=True, max_length=30),
    AfterValidator(_check_phone),
]
