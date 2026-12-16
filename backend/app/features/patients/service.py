from datetime import datetime, timezone

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.core.config import PAGE_SIZE
from app.core.errors import PatientNotFoundError
from app.features.patients.models import Patient
from app.features.patients.schemas import PatientCreate, PatientUpdate


def escape_like(value: str) -> str:
    """Escape SQL LIKE/ILIKE wildcard characters so % and _ match literally."""
    return value.replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_")


def list_patients(
    db: Session,
    *,
    search: str | None = None,
    ward: str | None = None,
    department: str | None = None,
    doctor: str | None = None,
    page: int = 1,
) -> dict:
    conditions = [Patient.deleted_at.is_(None)]

    if search and search.strip():
        escaped = escape_like(search.strip())
        conditions.append(Patient.name.ilike(f"%{escaped}%", escape="\\"))

    if ward and ward.strip():
        conditions.append(Patient.ward == ward.strip())

    if department and department.strip():
        conditions.append(Patient.department == department.strip())

    if doctor and doctor.strip():
        conditions.append(Patient.doctor == doctor.strip())

    total = db.scalar(select(func.count(Patient.id)).where(*conditions)) or 0

    stmt = (
        select(Patient)
        .where(*conditions)
        .order_by(Patient.admission_date.desc(), Patient.id.desc())
        .offset((page - 1) * PAGE_SIZE)
        .limit(PAGE_SIZE)
    )
    items = list(db.scalars(stmt).all())

    return {
        "items": items,
        "total": total,
        "page": page,
        "page_size": PAGE_SIZE,
    }


def get_active_patient(db: Session, patient_id: int) -> Patient:
    patient = db.scalar(
        select(Patient).where(Patient.id == patient_id, Patient.deleted_at.is_(None))
    )
    if patient is None:
        raise PatientNotFoundError()
    return patient


def create_patient(db: Session, payload: PatientCreate) -> Patient:
    patient = Patient(**payload.model_dump())
    db.add(patient)
    db.commit()
    db.refresh(patient)
    return patient


def update_patient(db: Session, patient_id: int, payload: PatientUpdate) -> Patient:
    patient = get_active_patient(db, patient_id)
    for field, value in payload.model_dump().items():
        setattr(patient, field, value)
    db.commit()
    db.refresh(patient)
    return patient


def discharge_patient(db: Session, patient_id: int) -> Patient:
    patient = get_active_patient(db, patient_id)
    if patient.status != "Discharged":
        patient.status = "Discharged"
        db.commit()
        db.refresh(patient)
    return patient


def soft_delete_patient(db: Session, patient_id: int) -> None:
    patient = get_active_patient(db, patient_id)
    patient.deleted_at = datetime.now(timezone.utc)
    db.commit()
