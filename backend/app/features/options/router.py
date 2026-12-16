from fastapi import APIRouter
from pydantic import BaseModel

from app.features.options.constants import (
    DEPARTMENTS,
    DOCTORS,
    GENDERS,
    STATUSES,
    WARDS,
)

router = APIRouter(prefix="/api")


class OptionsResponse(BaseModel):
    genders: list[str]
    wards: list[str]
    departments: list[str]
    doctors: list[str]
    statuses: list[str]


@router.get("/options", response_model=OptionsResponse)
def get_options() -> dict[str, list[str]]:
    return {
        "genders": GENDERS,
        "wards": WARDS,
        "departments": DEPARTMENTS,
        "doctors": DOCTORS,
        "statuses": STATUSES,
    }
