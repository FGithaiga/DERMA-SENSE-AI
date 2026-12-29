
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from backend.app.routes.analysis import router as analysis_router
from backend.app.routes.chat import router as chat_router
from backend.app.routes.products import router as products_router
from backend.app.routes.progress import router as progress_router
from backend.app.routes.auth import router as auth_router
from backend.app.routes.routine import router as routine_router
from backend.app.routes.product_identification import router as product_identification_router


app = FastAPI(
    title="DERMA-SENSE AI API",
    description="AI-powered skincare assessment and recommendation platform.",
    version="1.0.0"
)


app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Register API routes
app.include_router(analysis_router)
app.include_router(chat_router)
app.include_router(products_router)
app.include_router(progress_router)
app.include_router(auth_router)
app.include_router(routine_router)
app.include_router(product_identification_router)


@app.get("/")
def root():
    return {
        "message": "Welcome to DERMA-SENSE AI API",
        "status": "running",
        "version": "1.0.0"
    }


@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "application": "DERMA-SENSE AI",
        "backend": "FastAPI"
    }
