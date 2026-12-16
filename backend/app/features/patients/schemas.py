from datetime import date, datetime
from typing import Annotated

from pydantic import BaseModel, BeforeValidator, ConfigDict

from app.features.patients.validators import (
    UNSET,
    validate_admission_date,
    validate_age,
    validate_department,
    validate_doctor,
    validate_gender,
    validate_name,
    validate_status_create,
    validate_status_update,
    validate_ward,
)


class PatientBase(BaseModel):
    model_config = ConfigDict(validate_default=True)

    name: Annotated[str, BeforeValidator(validate_name)] = None  # type: ignore[assignment]
    age: Annotated[int, BeforeValidator(validate_age)] = None  # type: ignore[assignment]
    gender: Annotated[str, BeforeValidator(validate_gender)] = None  # type: ignore[assignment]
    ward: Annotated[str, BeforeValidator(validate_ward)] = None  # type: ignore[assignment]
    department: Annotated[str, BeforeValidator(validate_department)] = None  # type: ignore[assignment]
    doctor: Annotated[str, BeforeValidator(validate_doctor)] = None  # type: ignore[assignment]
    admission_date: Annotated[date, BeforeValidator(validate_admission_date)] = None  # type: ignore[assignment]


class PatientCreate(PatientBase):
    status: Annotated[str, BeforeValidator(validate_status_create)] = UNSET  # type: ignore[assignment]


class PatientUpdate(PatientBase):
    status: Annotated[str, BeforeValidator(validate_status_update)] = None  # type: ignore[assignment]


class PatientResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    age: int
    gender: str
    ward: str
    department: str
    doctor: str
    admission_date: date
    status: str
    created_at: datetime
    updated_at: datetime


class PatientListResponse(BaseModel):
    items: list[PatientResponse]
    total: int
    page: int
    page_size: int
