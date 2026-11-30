"""The Assistant's checks and replies (DECISIONS.md). Chats are never saved or logged."""

import re

from sqlalchemy.orm import Session

from app.core.errors import AppError
from app.core.rate_limit import RateLimiter
from app.llm import groq
from app.llm.prompt import REPLY_SCHEMA, ReplyKind, build_messages
from app.models import AppUser
from app.schemas.assistant import MAX_ANSWER, AssistantMessageIn, AssistantReplyOut
from app.services.access_service import get_allowed_actions

limiter = RateLimiter(limit=5, seconds=60)

# PT, XR and CR IDs, also when typed with spaces or without hyphens.
RECORD_ID = re.compile(r"\b(?:PT|XR|CR)[\s\-‐-―]*\d{4,}", re.IGNORECASE)

REFUSALS = {
    ReplyKind.PATIENT_DETAILS: (
        "I can't help with messages that include patient details. "
        "Remove them and ask how to use MCDSS."
    ),
    # CH-05, with an example of a feature that can be used now (DECISIONS.md).
    ReplyKind.DIAGNOSIS: (
        "I can't comment on images or diagnoses. "
        "I can help you use MCDSS, for example how to change your password."
    ),
    ReplyKind.OFF_TOPIC: "I can only help you use MCDSS.",
}


def reply_to(session: Session, user: AppUser, details: AssistantMessageIn) -> AssistantReplyOut:
    if not limiter.allow(user.user_id):
        raise _unavailable(429, "TOO_MANY_MESSAGES")

    history = [(exchange.question, exchange.answer) for exchange in details.history]
    texts = [details.message, *(text for exchange in history for text in exchange)]
    if any(RECORD_ID.search(text) for text in texts):
        return _refuse(ReplyKind.PATIENT_DETAILS)  # nothing is sent to the AI

    # Read for every question, so the Assistant always knows the user's current access.
    allowed = get_allowed_actions(session, user.user_id)
    messages = build_messages(user.role, allowed, history, details.message)
    session.rollback()  # frees the database connection while waiting for the AI
    try:
        answer = groq.get_json_reply(messages, REPLY_SCHEMA)
        kind, reply = ReplyKind(answer["kind"]), answer["reply"].strip()
    except (groq.LlmError, ValueError, LookupError, TypeError, AttributeError) as error:
        raise _unavailable(503, "ASSISTANT_UNAVAILABLE") from error

    if kind != ReplyKind.HELP:
        return _refuse(kind)  # the AI's own words are never shown
    if RECORD_ID.search(reply):
        return _refuse(ReplyKind.PATIENT_DETAILS)
    if not reply:
        raise _unavailable(503, "ASSISTANT_UNAVAILABLE")
    return AssistantReplyOut(kind=kind, reply=reply[:MAX_ANSWER])


def _refuse(kind: ReplyKind) -> AssistantReplyOut:
    return AssistantReplyOut(kind=kind, reply=REFUSALS[kind])


def _unavailable(status_code: int, code: str) -> AppError:
    """CH-06. It is also shown when the user sends too many messages."""
    return AppError(
        status_code, code, "The assistant is not responding. Try again in a minute."
    )
