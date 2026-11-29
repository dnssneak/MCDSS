"""Creates the FastAPI application (API gateway in figure 5.2)."""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.routes import health
from app.core.config import get_settings
from app.core.errors import AppError, handle_app_error

app = FastAPI(title="MCDSS API")
app.add_middleware(
    CORSMiddleware,
    allow_origins=[get_settings().frontend_origin],
    allow_methods=["*"],
    allow_headers=["*"],
)
app.add_exception_handler(AppError, handle_app_error)
app.include_router(health.router)
