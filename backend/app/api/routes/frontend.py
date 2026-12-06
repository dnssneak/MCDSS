"""Serves the built React app (frontend/dist) from the same address as the API, as deployed on
Render (DECISIONS.md, F17). The API is under /api, so every other address is a page: a file from
the build if one exists, otherwise index.html, and React Router shows the page or GL-11."""

from pathlib import Path

from fastapi import APIRouter, HTTPException
from fastapi.responses import FileResponse

DIST = Path(__file__).resolve().parents[4] / "frontend" / "dist"

router = APIRouter(include_in_schema=False)


def is_built() -> bool:
    return (DIST / "index.html").is_file()


@router.api_route("/{path:path}", methods=["GET", "HEAD"])
def read_page(path: str) -> FileResponse:
    if path == "api" or path.startswith("api/"):
        raise HTTPException(status_code=404, detail="Not Found")
    file = (DIST / path).resolve()
    if path and file.is_file() and file.is_relative_to(DIST):
        # Vite puts a content hash in every file name under assets/, so they never change.
        cache = "public, max-age=31536000, immutable" if path.startswith("assets/") else "no-cache"
        return FileResponse(file, headers={"Cache-Control": cache})
    return FileResponse(DIST / "index.html", headers={"Cache-Control": "no-cache"})
