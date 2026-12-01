import logging
from pathlib import Path
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import RedirectResponse
from fastapi.staticfiles import StaticFiles
from .database import initialize_database
from .routers import auth, books, loans, wishlist, notifications, admin

logging.basicConfig(level=logging.INFO)
BASE_DIR = Path(__file__).resolve().parents[2]
FRONTEND_DIR = BASE_DIR / "frontend"

app = FastAPI(
    title="Digital Library Portal API",
    description="FastAPI backend for the Digital Library Management Portal.",
    version="1.0.0",
)

# Same-origin hosting is used by default. These development origins are useful
# when the frontend is opened through VS Code Live Server during development.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://127.0.0.1:5500", "http://localhost:5500", "http://127.0.0.1:8000", "http://localhost:8000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(books.router)
app.include_router(loans.router)
app.include_router(wishlist.router)
app.include_router(notifications.router)
app.include_router(admin.router)


@app.on_event("startup")
def startup_event() -> None:
    initialize_database()


@app.get("/api/health", tags=["System"])
def health():
    from .database import client
    try:
        client.admin.command("ping")
        return {"status": "ok", "database": "connected"}
    except Exception as exc:
        return {"status": "degraded", "database": "unavailable", "detail": str(exc)}


@app.get("/", include_in_schema=False)
def home():
    return RedirectResponse(url="/pages/landing.html")


# Keep this mount last so /api routes are not swallowed by StaticFiles.
app.mount("/", StaticFiles(directory=str(FRONTEND_DIR), html=True), name="frontend")
