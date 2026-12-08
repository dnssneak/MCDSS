"""The required reason for a decision."""

from typing import Annotated

from pydantic import AfterValidator, BaseModel, StringConstraints

from app.schemas.fields import check_words

Reason = Annotated[
    str,
    StringConstraints(strip_whitespace=True, min_length=1, max_length=500),
    AfterValidator(check_words),
]


class ReasonIn(BaseModel):
    reason: Reason
