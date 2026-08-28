"""Small CRUD helpers used by the FastAPI routes."""

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from .models import Application
from .schemas import ApplicationCreate, ApplicationStatus, ApplicationUpdate


def get_applications(
    db: Session,
    status: ApplicationStatus | None = None,
    search: str | None = None,
) -> list[Application]:
    """Return applications, optionally filtered and searched."""

    statement = select(Application)
    if status is not None:
        statement = statement.where(Application.status == status.value)
    if search:
        search_term = f"%{search.strip()}%"
        statement = statement.where(
            Application.company.ilike(search_term) | Application.role.ilike(search_term)
        )
    statement = statement.order_by(Application.applied_date.desc(), Application.id.desc())
    return list(db.scalars(statement).all())


def get_application(db: Session, application_id: int) -> Application | None:
    """Find one application by id."""

    return db.get(Application, application_id)


def create_application(db: Session, application_data: ApplicationCreate) -> Application:
    """Persist a new application and return it."""

    application = Application(**application_data.model_dump(mode="python"))
    application.status = application.status.value
    db.add(application)
    db.commit()
    db.refresh(application)
    return application


def update_application(
    db: Session,
    application: Application,
    application_data: ApplicationUpdate,
) -> Application:
    """Apply only supplied fields to an existing application."""

    updates = application_data.model_dump(exclude_unset=True, mode="python")
    if "status" in updates and updates["status"] is not None:
        updates["status"] = updates["status"].value
    for field, value in updates.items():
        setattr(application, field, value)
    db.commit()
    db.refresh(application)
    return application


def delete_application(db: Session, application: Application) -> None:
    """Delete an existing application."""

    db.delete(application)
    db.commit()


def get_stats(db: Session) -> dict[str, int]:
    """Return one count for every supported status."""

    counts = {status.value: 0 for status in ApplicationStatus}
    grouped_counts = db.execute(
        select(Application.status, func.count(Application.id)).group_by(Application.status)
    )
    for status, count in grouped_counts:
        if status in counts:
            counts[status] = count
    return {"total": sum(counts.values()), **counts}
