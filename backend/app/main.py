"""Creates the FastAPI application (API gateway in figure 5.2). The API is under /api; when the
frontend has been built, the same app also serves its pages (DECISIONS.md, F17)."""

from fastapi import APIRouter, FastAPI
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware

from app.api.routes import (
    admin_activity,
    admin_change_requests,
    admin_radiologists,
    admin_registrations,
    auth,
    chat,
    chest_xrays,
    clinical_records,
    dashboard,
    frontend,
    health,
    patients,
    users,
)
from app.core.config import get_settings
from app.core.errors import (
    AppError,
    ServerErrorMiddleware,
    handle_app_error,
    handle_validation_error,
)
from app.core.security_headers import SecurityHeadersMiddleware

API_PREFIX = "/api"

app = FastAPI(
    title="MCDSS API",
    docs_url=f"{API_PREFIX}/docs",
    redoc_url=None,
    openapi_url=f"{API_PREFIX}/openapi.json",
)
# The last one added runs first, so this one runs inside the CORS middleware.
app.add_middleware(ServerErrorMiddleware)
app.add_middleware(
    CORSMiddleware,
    allow_origins=[get_settings().frontend_origin],
    allow_credentials=True,  # the browser must send the session cookie
    allow_methods=["*"],
    allow_headers=["*"],
)
# Added last, so it runs first and every response gets the headers, errors included.
app.add_middleware(SecurityHeadersMiddleware)
app.add_exception_handler(AppError, handle_app_error)
app.add_exception_handler(RequestValidationError, handle_validation_error)
api = APIRouter(prefix=API_PREFIX)
api.include_router(health.router)
api.include_router(auth.router)
api.include_router(users.router)
api.include_router(dashboard.router)
api.include_router(patients.router)
api.include_router(clinical_records.router)
api.include_router(chest_xrays.router)
api.include_router(admin_registrations.router)
api.include_router(admin_radiologists.router)
api.include_router(admin_activity.router)
api.include_router(admin_change_requests.router)
api.include_router(chat.router)
app.include_router(api)
if frontend.is_built():
    app.include_router(frontend.router)  # last, so the API routes come first
