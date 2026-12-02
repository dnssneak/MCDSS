"""The Assistant chatbot. It helps with using MCDSS and never reads patient data."""

from fastapi import APIRouter

from app.api.deps import CurrentUser, DbSession
from app.schemas.assistant import AssistantMessageIn, AssistantReplyOut
from app.services import assistant_service

router = APIRouter(prefix="/assistant", tags=["assistant"])


@router.post("/messages")
def send_message(
    details: AssistantMessageIn, user: CurrentUser, session: DbSession
) -> AssistantReplyOut:
    # The "Use the Assistant" permission is checked in the service, with the same query that
    # builds the prompt.
    return assistant_service.reply_to(session, user, details)
