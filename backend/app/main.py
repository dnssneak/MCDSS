"""Creates the FastAPI application (API gateway in figure 5.2)."""

from fastapi import FastAPI
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware

from app.api.routes import (
    admin_activity,
    admin_radiologists,
    admin_registrations,
    auth,
    dashboard,
    health,
    users,
)
from app.core.config import get_settings
from app.core.errors import AppError, handle_app_error, handle_validation_error

app = FastAPI(title="MCDSS API")
app.add_middleware(
    CORSMiddleware,
    allow_origins=[get_settings().frontend_origin],
    allow_credentials=True,  # the browser must send the session cookie
    allow_methods=["*"],
    allow_headers=["*"],
)
app.add_exception_handler(AppError, handle_app_error)
app.add_exception_handler(RequestValidationError, handle_validation_error)
app.include_router(health.router)
app.include_router(auth.router)
app.include_router(users.router)
app.include_router(dashboard.router)
app.include_router(admin_registrations.router)
app.include_router(admin_radiologists.router)
app.include_router(admin_activity.router)
