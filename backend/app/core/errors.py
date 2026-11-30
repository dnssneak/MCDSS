"""Errors returned by the API: {"detail": ..., "code": ...}, plus any extra values."""

import logging

from fastapi import Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from starlette.types import ASGIApp, Message, Receive, Scope, Send

logger = logging.getLogger(__name__)


class AppError(Exception):
    def __init__(self, status_code: int, code: str, detail: str, **extra: object) -> None:
        super().__init__(detail)
        self.status_code = status_code
        self.code = code
        self.detail = detail
        self.extra = extra


async def handle_app_error(_: Request, error: AppError) -> JSONResponse:
    return JSONResponse(
        status_code=error.status_code,
        content={"detail": error.detail, "code": error.code, **error.extra},
    )


async def handle_validation_error(_: Request, error: RequestValidationError) -> JSONResponse:
    """Adds a message for each field. FastAPI's own reply repeats the input, even passwords."""
    fields = {
        str(item["loc"][-1]): item["msg"].removeprefix("Value error, ") for item in error.errors()
    }
    return JSONResponse(
        status_code=422,
        content={
            "detail": "Check the highlighted fields and try again.",
            "code": "VALIDATION_ERROR",
            "fields": fields,
        },
    )


class ServerErrorMiddleware:
    """Replies to unexpected errors. It must run inside the CORS middleware: FastAPI's own reply
    has no CORS headers, so the browser would report a lost connection instead (GL-06)."""

    def __init__(self, app: ASGIApp) -> None:
        self.app = app

    async def __call__(self, scope: Scope, receive: Receive, send: Send) -> None:
        started = False

        async def track_start(message: Message) -> None:
            nonlocal started
            started = started or message["type"] == "http.response.start"
            await send(message)

        try:
            await self.app(scope, receive, track_start)
        except Exception:
            if scope["type"] != "http" or started:
                raise
            logger.exception("Unexpected error")
            response = JSONResponse(
                status_code=500,
                content={
                    "detail": "There was a problem on our side. Try again in a few minutes.",
                    "code": "SERVER_ERROR",
                },
            )
            await response(scope, receive, send)
