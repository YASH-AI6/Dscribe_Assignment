from fastapi import APIRouter, Depends, Query, Response, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.features.patients import service
from app.features.patients.schemas import (
    PatientCreate,
    PatientListResponse,
    PatientResponse,
    PatientUpdate,
)
from app.features.patients.validators import parse_page_query

router = APIRouter(prefix="/api/patients")


@router.get("", response_model=PatientListResponse)
def list_patients_endpoint(
    search: str | None = Query(default=None),
    ward: str | None = Query(default=None),
    department: str | None = Query(default=None),
    doctor: str | None = Query(default=None),
    page: int = Depends(parse_page_query),
    db: Session = Depends(get_db),
) -> dict:
    return service.list_patients(
        db,
        search=search,
        ward=ward,
        department=department,
        doctor=doctor,
        page=page,
    )


@router.post(
    "",
    response_model=PatientResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_patient_endpoint(
    payload: PatientCreate,
    db: Session = Depends(get_db),
) -> PatientResponse:
    return service.create_patient(db, payload)


@router.put("/{patient_id}", response_model=PatientResponse)
def update_patient_endpoint(
    patient_id: int,
    payload: PatientUpdate,
    db: Session = Depends(get_db),
) -> PatientResponse:
    return service.update_patient(db, patient_id, payload)


@router.patch("/{patient_id}/discharge", response_model=PatientResponse)
def discharge_patient_endpoint(
    patient_id: int,
    db: Session = Depends(get_db),
) -> PatientResponse:
    return service.discharge_patient(db, patient_id)


@router.delete(
    "/{patient_id}",
    status_code=status.HTTP_204_NO_CONTENT,
)
def delete_patient_endpoint(
    patient_id: int,
    db: Session = Depends(get_db),
) -> Response:
    service.soft_delete_patient(db, patient_id)
    return Response(status_code=status.HTTP_204_NO_CONTENT)
