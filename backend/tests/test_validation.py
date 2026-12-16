from datetime import date, datetime, timezone

import pytest

from app.core.database import get_db
from app.features.patients import validators


def valid_payload(**overrides):
    data = {
        "name": "Aarav Sharma",
        "age": 34,
        "gender": "Male",
        "ward": "General",
        "department": "General Medicine",
        "doctor": "Dr. Ananya Sharma",
        "admission_date": validators.ist_today().isoformat(),
    }
    data.update(overrides)
    return data


def test_all_required_fields_missing_returns_exact_labels(client):
    res = client.post("/api/patients", json={})
    assert res.status_code == 422
    assert res.json() == {
        "detail": "Validation failed",
        "errors": {
            "name": "Name is required",
            "age": "Age is required",
            "gender": "Gender is required",
            "ward": "Ward is required",
            "department": "Department is required",
            "doctor": "Doctor is required",
            "admission_date": "Admission Date is required",
        },
    }


@pytest.mark.parametrize("empty_val", [None, "", "   "])
def test_null_empty_whitespace_required_fields(client, empty_val):
    payload = {
        "name": empty_val,
        "age": empty_val,
        "gender": empty_val,
        "ward": empty_val,
        "department": empty_val,
        "doctor": empty_val,
        "admission_date": empty_val,
        "status": empty_val,
    }
    res = client.post("/api/patients", json=payload)
    assert res.status_code == 422
    assert res.json() == {
        "detail": "Validation failed",
        "errors": {
            "name": "Name is required",
            "age": "Age is required",
            "gender": "Gender is required",
            "ward": "Ward is required",
            "department": "Department is required",
            "doctor": "Doctor is required",
            "admission_date": "Admission Date is required",
            "status": "Status is required",
        },
    }


def test_name_trimming_and_validation(client):
    ok_res = client.post("/api/patients", json=valid_payload(name="  Priya Nair  "))
    assert ok_res.status_code == 201
    assert ok_res.json()["name"] == "Priya Nair"

    max_len_res = client.post("/api/patients", json=valid_payload(name="A" * 100))
    assert max_len_res.status_code == 201

    too_long = client.post("/api/patients", json=valid_payload(name="A" * 101))
    assert too_long.status_code == 422
    assert too_long.json()["errors"]["name"] == "Name must be 100 characters or fewer"

    for bad_name in ["Aarav1", "Aarav@Sharma", "Aarav  Sharma", "Aarav_S", 123]:
        res = client.post("/api/patients", json=valid_payload(name=bad_name))
        assert res.status_code == 422
        assert res.json()["errors"]["name"] == "Name can contain letters only"


def test_age_strict_integer_and_bounds(client):
    for ok_age in [0, 120]:
        res = client.post("/api/patients", json=valid_payload(age=ok_age))
        assert res.status_code == 201

    for bad_age in [-1, 121, "25", 25.5, 25.0, True, False]:
        res = client.post("/api/patients", json=valid_payload(age=bad_age))
        assert res.status_code == 422
        assert res.json()["errors"]["age"] == "Age must be between 0 and 120"


def test_dropdown_fields_invalid_values(client):
    res = client.post(
        "/api/patients",
        json=valid_payload(
            gender="Unknown",
            ward="VIP",
            department="Dermatology",
            doctor="Dr. Nobody",
            status="Pending",
        ),
    )
    assert res.status_code == 422
    assert res.json() == {
        "detail": "Validation failed",
        "errors": {
            "gender": "Select a gender",
            "ward": "Select a ward",
            "department": "Select a department",
            "doctor": "Select a doctor",
            "status": "Select a status",
        },
    }


@pytest.mark.parametrize(
    "bad_date",
    ["16-12-2026", "2026-02-30", "2026-1-5", "not-a-date", 20261216],
)
def test_admission_date_malformed_or_impossible(client, bad_date):
    res = client.post("/api/patients", json=valid_payload(admission_date=bad_date))
    assert res.status_code == 422
    assert res.json()["errors"]["admission_date"] == (
        "Enter a valid admission date (YYYY-MM-DD)"
    )


def test_admission_date_ist_boundary(client, monkeypatch):
    class FakeDateTime(datetime):
        @classmethod
        def now(cls, tz=None):
            utc_dt = datetime(2026, 12, 15, 20, 0, 0, tzinfo=timezone.utc)
            return utc_dt.astimezone(tz) if tz else utc_dt

    monkeypatch.setattr(validators, "datetime", FakeDateTime)
    assert validators.ist_today() == date(2026, 12, 16)

    # Allowed on 2026-12-16 even though UTC date is still 2026-12-15
    ok_res = client.post(
        "/api/patients", json=valid_payload(admission_date="2026-12-16")
    )
    assert ok_res.status_code == 201

    # 2026-12-17 is tomorrow in IST -> rejected
    future_res = client.post(
        "/api/patients", json=valid_payload(admission_date="2026-12-17")
    )
    assert future_res.status_code == 422
    assert (
        future_res.json()["errors"]["admission_date"]
        == "Admission date cannot be a future date"
    )


def test_post_defaults_status_while_put_requires_status(client):
    created = client.post("/api/patients", json=valid_payload())
    assert created.status_code == 201
    patient = created.json()
    assert patient["status"] == "Admitted"

    discharged = client.patch(f"/api/patients/{patient['id']}/discharge")
    assert discharged.status_code == 200
    assert discharged.json()["status"] == "Discharged"

    # PUT omitting status must fail with "Status is required" and NOT reset Discharged
    put_missing = client.put(f"/api/patients/{patient['id']}", json=valid_payload())
    assert put_missing.status_code == 422
    assert put_missing.json()["errors"]["status"] == "Status is required"

    listed = client.get("/api/patients").json()["items"]
    assert listed[0]["status"] == "Discharged"


def test_malformed_json_and_non_object_return_422(client):
    res_bad_json = client.post(
        "/api/patients",
        content="{bad json",
        headers={"Content-Type": "application/json"},
    )
    assert res_bad_json.status_code == 422
    assert res_bad_json.json() == {
        "detail": "Validation failed",
        "errors": {"body": "Invalid JSON request body"},
    }

    res_list_json = client.post("/api/patients", json=[1, 2, 3])
    assert res_list_json.status_code == 422
    assert res_list_json.json()["detail"] == "Validation failed"


def test_invalid_page_query_param_returns_422(client):
    for bad_page in ["0", "-1", "abc", "1.5"]:
        res = client.get(f"/api/patients?page={bad_page}")
        assert res.status_code == 422
        assert res.json() == {
            "detail": "Validation failed",
            "errors": {"page": "Page must be a positive integer"},
        }

    # Empty page= behaves like default page 1
    ok_empty = client.get("/api/patients?search=&ward=&department=&doctor=&page=")
    assert ok_empty.status_code == 200
    assert ok_empty.json()["page"] == 1


def test_unexpected_error_returns_generic_500(client):
    from app.main import app

    def broken_db():
        raise RuntimeError("sensitive connection string leaked here")

    app.dependency_overrides[get_db] = broken_db
    res = client.get("/api/health")
    assert res.status_code == 500
    assert res.json() == {"detail": "Internal server error"}
