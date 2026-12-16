import re
from datetime import date, datetime
from typing import Any
from zoneinfo import ZoneInfo

from fastapi import Query
from fastapi.exceptions import RequestValidationError

from app.features.options.constants import (
    DEPARTMENTS,
    DOCTORS,
    GENDERS,
    STATUSES,
    WARDS,
)

IST_TIMEZONE = ZoneInfo("Asia/Kolkata")
NAME_PATTERN = re.compile(r"^[A-Za-z]+( [A-Za-z]+)*$")
DATE_PATTERN = re.compile(r"^\d{4}-\d{2}-\d{2}$")
UNSET = object()


def ist_today() -> date:
    """Return the current calendar date in IST (Asia/Kolkata)."""
    return datetime.now(IST_TIMEZONE).date()


def _is_missing(value: Any) -> bool:
    return value is None or (isinstance(value, str) and value.strip() == "")


def validate_name(value: Any) -> str:
    if _is_missing(value):
        raise ValueError("Name is required")
    if not isinstance(value, str):
        raise ValueError("Name can contain letters only")
    trimmed = value.strip()
    if not NAME_PATTERN.fullmatch(trimmed):
        raise ValueError("Name can contain letters only")
    if len(trimmed) > 100:
        raise ValueError("Name must be 100 characters or fewer")
    return trimmed


def validate_age(value: Any) -> int:
    if _is_missing(value):
        raise ValueError("Age is required")
    if isinstance(value, bool) or not isinstance(value, int):
        raise ValueError("Age must be between 0 and 120")
    if value < 0 or value > 120:
        raise ValueError("Age must be between 0 and 120")
    return value


def _validate_choice(
    value: Any, allowed: list[str], required_label: str, select_label: str
) -> str:
    if _is_missing(value):
        raise ValueError(f"{required_label} is required")
    if not isinstance(value, str):
        raise ValueError(f"Select a {select_label}")
    trimmed = value.strip()
    if trimmed not in allowed:
        raise ValueError(f"Select a {select_label}")
    return trimmed


def validate_gender(value: Any) -> str:
    return _validate_choice(value, GENDERS, "Gender", "gender")


def validate_ward(value: Any) -> str:
    return _validate_choice(value, WARDS, "Ward", "ward")


def validate_department(value: Any) -> str:
    return _validate_choice(value, DEPARTMENTS, "Department", "department")


def validate_doctor(value: Any) -> str:
    return _validate_choice(value, DOCTORS, "Doctor", "doctor")


def validate_admission_date(value: Any) -> date:
    if _is_missing(value):
        raise ValueError("Admission Date is required")
    if not isinstance(value, str):
        raise ValueError("Enter a valid admission date (YYYY-MM-DD)")
    trimmed = value.strip()
    if not DATE_PATTERN.fullmatch(trimmed):
        raise ValueError("Enter a valid admission date (YYYY-MM-DD)")
    try:
        parsed = date.fromisoformat(trimmed)
    except ValueError as exc:
        raise ValueError("Enter a valid admission date (YYYY-MM-DD)") from exc
    if parsed > ist_today():
        raise ValueError("Admission date cannot be a future date")
    return parsed


def validate_status_create(value: Any) -> str:
    if value is UNSET:
        return "Admitted"
    return _validate_choice(value, STATUSES, "Status", "status")


def validate_status_update(value: Any) -> str:
    return _validate_choice(value, STATUSES, "Status", "status")


def parse_page_query(
    page: str | None = Query(default=None, description="Page number (1 or greater)"),
) -> int:
    if page is None or page.strip() == "":
        return 1
    trimmed = page.strip()
    if not trimmed.isdigit() or int(trimmed) < 1:
        raise RequestValidationError(
            [
                {
                    "type": "value_error",
                    "loc": ("query", "page"),
                    "msg": "Page must be a positive integer",
                    "input": page,
                }
            ]
        )
    return int(trimmed)
