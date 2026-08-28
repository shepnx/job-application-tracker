"""FastAPI application and REST routes."""

import os

from fastapi import Depends, FastAPI, HTTPException, Query, Response, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session

from . import crud
from .database import Base, engine, get_db
from .schemas import (
    ApplicationCreate,
    ApplicationRead,
    ApplicationStatus,
    ApplicationUpdate,
    StatsRead,
)


Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Job Application Tracker API",
    description="A small REST API for tracking applications through hiring stages.",
    version="1.0.0",
)

frontend_origins = os.getenv("FRONTEND_URL", "http://localhost:5173,http://127.0.0.1:5173").split(",")
app.add_middleware(
    CORSMiddleware,
    allow_origins=[origin.strip() for origin in frontend_origins if origin.strip()],
    allow_credentials=False,
    allow_methods=["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
    allow_headers=["*"] ,
)


@app.get("/health")
def health_check() -> dict[str, str]:
    """Confirm that the API process is available."""

    return {"status": "ok"}


@app.post(
    "/applications",
    response_model=ApplicationRead,
    status_code=status.HTTP_201_CREATED,
)
def create_application(
    application_data: ApplicationCreate,
    db: Session = Depends(get_db),
) -> object:
    """Create an application."""

    return crud.create_application(db, application_data)


@app.get("/applications", response_model=list[ApplicationRead])
def list_applications(
    status_filter: ApplicationStatus | None = Query(default=None, alias="status"),
    search: str | None = Query(default=None, max_length=100),
    db: Session = Depends(get_db),
) -> list[object]:
    """List applications with optional status and text filters."""

    return crud.get_applications(db, status=status_filter, search=search)


@app.get("/applications/{application_id}", response_model=ApplicationRead)
def read_application(application_id: int, db: Session = Depends(get_db)) -> object:
    """Get one application by id."""

    application = crud.get_application(db, application_id)
    if application is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Application not found")
    return application


@app.patch("/applications/{application_id}", response_model=ApplicationRead)
def edit_application(
    application_id: int,
    application_data: ApplicationUpdate,
    db: Session = Depends(get_db),
) -> object:
    """Partially update one application."""

    application = crud.get_application(db, application_id)
    if application is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Application not found")
    return crud.update_application(db, application, application_data)


@app.delete("/applications/{application_id}", status_code=status.HTTP_204_NO_CONTENT)
def remove_application(application_id: int, db: Session = Depends(get_db)) -> Response:
    """Delete one application."""

    application = crud.get_application(db, application_id)
    if application is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Application not found")
    crud.delete_application(db, application)
    return Response(status_code=status.HTTP_204_NO_CONTENT)


@app.get("/stats", response_model=StatsRead)
def application_stats(db: Session = Depends(get_db)) -> dict[str, int]:
    """Return dashboard counts."""

    return crud.get_stats(db)
