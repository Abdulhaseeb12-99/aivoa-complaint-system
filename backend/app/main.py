"""
FastAPI application entrypoint for the AIVOA Customer Complaint Management System.
"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.database import Base, engine
from app.routers import complaints

# Create tables on startup if they don't exist yet.
# For anything beyond local dev/demo, use Alembic migrations instead (see /alembic).
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="AIVOA Customer Complaint Management System",
    description="AI-powered complaint intake for pharmaceutical manufacturing QMS.",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(complaints.router)


@app.get("/health")
def health_check():
    return {"status": "ok", "env": settings.app_env}
