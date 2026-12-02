"""The Assistant's checks and replies (DECISIONS.md). Chats are never saved or logged."""

import re

from sqlalchemy.orm import Session

from app.core.errors import AppError
from app.core.permissions import Action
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
EMPTY_HELP = "Happy to help! What would you like to know about MCDSS?"


def reply_to(session: Session, user: AppUser, details: AssistantMessageIn) -> AssistantReplyOut:
    # Read for every question, so a permission change applies at once. One query serves both the
    # permission check and the prompt, because each database round trip delays the reply.
    allowed = get_allowed_actions(session, user.user_id)
    if Action.USE_ASSISTANT not in allowed:
        raise AppError(403, "ACCESS_DENIED", "You do not have permission to do this.")
    if not limiter.allow(user.user_id):
        raise _unavailable(429, "TOO_MANY_MESSAGES")

    history = [(exchange.question, exchange.answer) for exchange in details.history]
    texts = [details.message, *(text for exchange in history for text in exchange)]
    if any(RECORD_ID.search(text) for text in texts):
        return _refuse(ReplyKind.PATIENT_DETAILS)  # nothing is sent to the AI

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
    # The AI sometimes answers thanks or a greeting with nothing, which is not an error.
    return AssistantReplyOut(kind=kind, reply=reply[:MAX_ANSWER] or EMPTY_HELP)


def _refuse(kind: ReplyKind) -> AssistantReplyOut:
    return AssistantReplyOut(kind=kind, reply=REFUSALS[kind])


def _unavailable(status_code: int, code: str) -> AppError:
    """CH-06. It is also shown when the user sends too many messages."""
    return AppError(
        status_code, code, "The assistant is not responding. Try again in a minute."
    )
