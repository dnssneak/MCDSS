"""The Assistant chatbot. It helps with using MCDSS and never reads patient data."""

from fastapi import APIRouter, Depends

from app.api.deps import CurrentUser, DbSession, require_permission
from app.core.permissions import Action
from app.schemas.assistant import AssistantMessageIn, AssistantReplyOut
from app.services import assistant_service

router = APIRouter(
    prefix="/assistant",
    tags=["assistant"],
    dependencies=[Depends(require_permission(Action.USE_ASSISTANT))],
)


@router.post("/messages")
def send_message(
    details: AssistantMessageIn, user: CurrentUser, session: DbSession
) -> AssistantReplyOut:
    return assistant_service.reply_to(session, user, details)
