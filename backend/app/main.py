import os
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from backend.app.database import Base, engine
from backend.app import models

from backend.app.routes.analysis import router as analysis_router
from backend.app.routes.chat import router as chat_router
from backend.app.routes.products import router as products_router
from backend.app.routes.progress import router as progress_router
from backend.app.routes.auth import router as auth_router
from backend.app.routes.routine import router as routine_router
from backend.app.routes.product_identification import (
    router as product_identification_router,
)


# --------------------------------------------------
# APPLICATION CONFIGURATION
# --------------------------------------------------

APP_VERSION = "1.0.0"


# --------------------------------------------------
# DATABASE INITIALIZATION
# --------------------------------------------------

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Register models and create missing database tables.
    Base.metadata.create_all(bind=engine)

    print("DERMA-SENSE AI DATABASE INITIALIZED")

    yield


app = FastAPI(
    title="DERMA-SENSE AI API",
    description=(
        "AI-powered skincare assessment, personalized "
        "recommendations, skin progress tracking, and AI assistance."
    ),
    version=APP_VERSION,
    lifespan=lifespan,
)


# --------------------------------------------------
# CORS CONFIGURATION
# --------------------------------------------------

DEFAULT_ORIGINS = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "https://derma-sense-ai-1-54c1.onrender.com",
]

# Optional additional origins configured through Render.
# Separate multiple origins using commas.
EXTRA_ORIGINS = os.getenv("FRONTEND_ORIGINS", "")

extra_origins = [
    origin.strip().rstrip("/")
    for origin in EXTRA_ORIGINS.split(",")
    if origin.strip()
]

ALLOWED_ORIGINS = list(
    dict.fromkeys(
        origin.rstrip("/")
        for origin in DEFAULT_ORIGINS + extra_origins
    )
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allow_headers=["Authorization", "Content-Type", "Accept"],
)


# --------------------------------------------------
# API ROUTER REGISTRATION
# --------------------------------------------------

app.include_router(analysis_router)
app.include_router(chat_router)
app.include_router(products_router)
app.include_router(progress_router)
app.include_router(auth_router)
app.include_router(routine_router)
app.include_router(product_identification_router)


# --------------------------------------------------
# ROOT ENDPOINT
# --------------------------------------------------

@app.get("/", tags=["System"])
def root():
    return {
        "message": "Welcome to DERMA-SENSE AI API",
        "status": "running",
        "application": "DERMA-SENSE AI",
        "version": APP_VERSION,
    }


# --------------------------------------------------
# HEALTH CHECK
# --------------------------------------------------

@app.get("/health", tags=["System"])
def health_check():
    return {
        "status": "healthy",
        "application": "DERMA-SENSE AI",
        "backend": "FastAPI",
        "version": APP_VERSION,
    }