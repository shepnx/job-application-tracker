"""Pydantic request and response schemas."""

from datetime import date
from enum import Enum

from pydantic import BaseModel, ConfigDict, Field, field_validator


class ApplicationStatus(str, Enum):
    """Statuses supported by the tracker."""

    applied = "applied"
    interview = "interview"
    rejected = "rejected"
    offer = "offer"


def _strip_required(value: str) -> str:
    """Trim text and reject strings that only contain whitespace."""

    cleaned = value.strip()
    if not cleaned:
        raise ValueError("must not be blank")
    return cleaned


class ApplicationCreate(BaseModel):
    """Fields accepted when creating an application."""

    company: str = Field(min_length=1, max_length=100)
    role: str = Field(min_length=1, max_length=150)
    status: ApplicationStatus = ApplicationStatus.applied
    applied_date: date
    salary: str | None = Field(default=None, max_length=100)
    notes: str | None = None

    _company_is_valid = field_validator("company")( _strip_required)
    _role_is_valid = field_validator("role")( _strip_required)

    @field_validator("salary")
    @classmethod
    def normalize_salary(cls, value: str | None) -> str | None:
        return value.strip() if value is not None and value.strip() else None

    @field_validator("notes")
    @classmethod
    def normalize_notes(cls, value: str | None) -> str | None:
        return value.strip() if value is not None and value.strip() else None


class ApplicationUpdate(BaseModel):
    """Optional fields accepted when partially updating an application."""

    company: str | None = Field(default=None, min_length=1, max_length=100)
    role: str | None = Field(default=None, min_length=1, max_length=150)
    status: ApplicationStatus | None = None
    applied_date: date | None = None
    salary: str | None = Field(default=None, max_length=100)
    notes: str | None = None

    _company_is_valid = field_validator("company")( _strip_required)
    _role_is_valid = field_validator("role")( _strip_required)

    @field_validator("salary")
    @classmethod
    def normalize_salary(cls, value: str | None) -> str | None:
        return value.strip() if value is not None and value.strip() else None

    @field_validator("notes")
    @classmethod
    def normalize_notes(cls, value: str | None) -> str | None:
        return value.strip() if value is not None and value.strip() else None


class ApplicationRead(BaseModel):
    """Application returned by the API."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    company: str
    role: str
    status: ApplicationStatus
    applied_date: date
    salary: str | None
    notes: str | None


class StatsRead(BaseModel):
    """Dashboard counts returned by the API."""

    total: int
    applied: int
    interview: int
    rejected: int
    offer: int
