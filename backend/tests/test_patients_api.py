from datetime import date, timedelta

import pytest
from sqlalchemy import text
from sqlalchemy.exc import IntegrityError

from app.core.config import PAGE_SIZE
from app.features.patients.validators import ist_today


def make_patient(client, **overrides):
    payload = {
        "name": "Rohan Verma",
        "age": 45,
        "gender": "Male",
        "ward": "General",
        "department": "General Medicine",
        "doctor": "Dr. Ananya Sharma",
        "admission_date": ist_today().isoformat(),
        "status": "Admitted",
    }
    payload.update(overrides)
    res = client.post("/api/patients", json=payload)
    assert res.status_code == 201, res.text
    return res.json()


def test_crud_ordering_and_pagination(client):
    today = ist_today()
    yesterday = today - timedelta(days=1)

    # Create 25 patients: 20 yesterday, 5 today
    for i in range(20):
        make_patient(
            client,
            name=f"Old Patient {chr(65 + i)}",
            admission_date=yesterday.isoformat(),
        )
    newest = []
    for i in range(5):
        p = make_patient(
            client,
            name=f"New Patient {chr(65 + i)}",
            admission_date=today.isoformat(),
        )
        newest.append(p)

    page1 = client.get("/api/patients?page=1")
    assert page1.status_code == 200
    body1 = page1.json()
    assert body1["total"] == 25
    assert body1["page"] == 1
    assert body1["page_size"] == PAGE_SIZE
    assert len(body1["items"]) == PAGE_SIZE
    # Newest admission_date first, then highest id first
    assert [item["id"] for item in body1["items"][:5]] == [
        p["id"] for p in reversed(newest)
    ]

    page2 = client.get("/api/patients?page=2")
    assert page2.status_code == 200
    body2 = page2.json()
    assert body2["total"] == 25
    assert len(body2["items"]) == 5

    page3 = client.get("/api/patients?page=3")
    assert page3.status_code == 200
    assert page3.json()["items"] == []
    assert page3.json()["total"] == 25


def test_search_case_insensitive_wildcard_escape_and_filters(client):
    p1 = make_patient(
        client,
        name="Ananya Iyer",
        ward="ICU",
        department="Cardiology",
        doctor="Dr. Arjun Mehta",
    )
    make_patient(
        client,
        name="Ananya Rao",
        ward="General",
        department="Cardiology",
        doctor="Dr. Arjun Mehta",
    )
    make_patient(
        client,
        name="Vikram Patel",
        ward="ICU",
        department="Neurology",
        doctor="Dr. Farah Khan",
    )

    # Case-insensitive partial name search
    res_search = client.get("/api/patients?search=iyer")
    assert res_search.status_code == 200
    assert [x["id"] for x in res_search.json()["items"]] == [p1["id"]]

    # % and _ must be treated as literal characters, NOT wildcards
    for wildcard in ["%", "_"]:
        res_wild = client.get(f"/api/patients?search={wildcard}")
        assert res_wild.status_code == 200
        assert res_wild.json()["total"] == 0
        assert res_wild.json()["items"] == []

    # Single and combined filters + search
    res_ward = client.get("/api/patients?ward=ICU")
    assert res_ward.json()["total"] == 2

    res_combo = client.get(
        "/api/patients?search=ananya&ward=ICU&department=Cardiology&doctor=Dr.+Arjun+Mehta"
    )
    assert res_combo.status_code == 200
    assert [x["id"] for x in res_combo.json()["items"]] == [p1["id"]]


def test_edit_discharge_idempotency_and_soft_delete(client, db_session):
    created = make_patient(client, name="Meera Nair", status="Admitted")
    pid = created["id"]

    # Edit
    updated_payload = {
        "name": "Meera Menon",
        "age": 31,
        "gender": "Female",
        "ward": "Private",
        "department": "Orthopaedics",
        "doctor": "Dr. Vikram Singh",
        "admission_date": (ist_today() - timedelta(days=2)).isoformat(),
        "status": "Admitted",
    }
    res_put = client.put(f"/api/patients/{pid}", json=updated_payload)
    assert res_put.status_code == 200
    assert res_put.json()["name"] == "Meera Menon"
    assert res_put.json()["ward"] == "Private"

    # Discharge twice (safe to repeat)
    d1 = client.patch(f"/api/patients/{pid}/discharge")
    assert d1.status_code == 200
    assert d1.json()["status"] == "Discharged"

    d2 = client.patch(f"/api/patients/{pid}/discharge")
    assert d2.status_code == 200
    assert d2.json()["status"] == "Discharged"

    # Soft delete
    del_res = client.delete(f"/api/patients/{pid}")
    assert del_res.status_code == 204

    # Row still exists in DB with deleted_at set
    deleted_at = db_session.execute(
        text("SELECT deleted_at FROM patients WHERE id = :pid"), {"pid": pid}
    ).scalar_one()
    assert deleted_at is not None

    # Never appears in list; edit, discharge, and delete return 404
    assert client.get("/api/patients").json()["total"] == 0

    for method, url, kwargs in [
        ("put", f"/api/patients/{pid}", {"json": updated_payload}),
        ("patch", f"/api/patients/{pid}/discharge", {}),
        ("delete", f"/api/patients/{pid}", {}),
    ]:
        res = getattr(client, method)(url, **kwargs)
        assert res.status_code == 404
        assert res.json() == {"detail": "Patient not found"}


def test_missing_patient_returns_404(client):
    res = client.patch("/api/patients/99999/discharge")
    assert res.status_code == 404
    assert res.json() == {"detail": "Patient not found"}


def test_database_indexes_and_check_constraints(db_session):
    indexes = set(
        db_session.execute(
            text("SELECT indexname FROM pg_indexes WHERE tablename = 'patients'")
        ).scalars()
    )
    assert {
        "ix_patients_name_trgm",
        "ix_patients_ward",
        "ix_patients_department",
        "ix_patients_doctor",
        "ix_patients_admission_date",
    }.issubset(indexes)

    with pytest.raises(IntegrityError):
        db_session.execute(
            text(
                "INSERT INTO patients "
                "(name, age, gender, ward, department, doctor, admission_date, status) "
                "VALUES ('Test', 150, 'Male', 'General', 'ENT', 'Dr. Arjun Mehta', :d, 'Admitted')"
            ),
            {"d": date.today()},
        )
    db_session.rollback()

    with pytest.raises(IntegrityError):
        db_session.execute(
            text(
                "INSERT INTO patients "
                "(name, age, gender, ward, department, doctor, admission_date, status) "
                "VALUES ('Test', 20, 'Male', 'General', 'ENT', 'Dr. Arjun Mehta', :d, 'Pending')"
            ),
            {"d": date.today()},
        )
    db_session.rollback()
