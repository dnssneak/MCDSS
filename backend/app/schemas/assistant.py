"""Assistant messages (CH-01 to CH-07). They are never saved."""

from typing import Annotated

from pydantic import BaseModel, Field, StringConstraints

from app.llm.prompt import ReplyKind

MAX_ANSWER = 4000

Question = Annotated[
    str, StringConstraints(strip_whitespace=True, min_length=1, max_length=500)
]


class ExchangeIn(BaseModel):
    question: Question
    answer: Annotated[str, StringConstraints(min_length=1, max_length=MAX_ANSWER)]


class AssistantMessageIn(BaseModel):
    """The browser keeps the recent chat and sends the last 3 help answers (DECISIONS.md)."""

    message: Question
    history: Annotated[list[ExchangeIn], Field(max_length=3)] = []


class AssistantReplyOut(BaseModel):
    kind: ReplyKind
    reply: str
