"""Errors returned by the API: {"detail": ..., "code": ...}, plus any extra values."""

from fastapi import Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse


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
