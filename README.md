# Patient Admission Management App

A full-stack Patient Admission Management web application built for hospital staff to register, search, filter, update, discharge, and soft-delete patient records across desktop, tablet, and mobile devices.

## Live Link

- **App:** https://dscribe-assignment-skp6.onrender.com/
- **API docs (Swagger):** https://dscribe-assignment-skp6.onrender.com/docs
- **Health check:** https://dscribe-assignment-skp6.onrender.com/api/health

> Hosted on Render's free plan, so the first load after inactivity may take about a minute.

## Tech Stack

| Layer | Technology |
| --- | --- |
| Frontend | React 19, Vite 6, Plain CSS |
| Backend | Python 3.11, FastAPI, Pydantic v2, SQLAlchemy 2, Alembic |
| Database | PostgreSQL 16 (`pg_trgm` trigram GIN index + B-tree indexes) |
| Testing | `pytest` against a real PostgreSQL test database (`_test`) |
| Deployment | Single multi-stage Docker web service + PostgreSQL on Render |

## Features

- **Add Patient & Dual-Layer Validation:** Enforces required fields, letter-only trimmed names (max 100 chars), strict integer age (`0–120`), valid dropdown choices, and IST (`Asia/Kolkata`) non-future admission dates on both frontend and backend.
- **Paginated Patient List:** Displays 20 records per page sorted newest admission first (`admission_date DESC, id DESC`) with all 8 patient fields.
- **Combined Search & Filters:** Case-insensitive partial name search (300ms debounced with `AbortController`) combined with Ward, Department, and Doctor filters, plus one-click reset. SQL `%` and `_` wildcards are escaped.
- **Edit Patient:** Opens a pre-filled modal with identical validation and preserves status integrity.
- **One-Click Discharge:** Idempotent `PATCH` action updates status from `Admitted` to `Discharged` and hides the Discharge button.
- **Soft Delete with Confirmation:** Confirmation dialog names the patient; sets `deleted_at` in PostgreSQL so deleted rows never appear or get edited.
- **Responsive Design:** Desktop table (`>= 1200px`), 2-column cards (`640–1199px`), and 1-column cards with full-screen form modal (`< 640px`).

## Screenshots

### Desktop (`1280px`)
![Desktop Patient List](docs/screenshots/desktop-list.png)

### Form Validation (`1280px`)
![Form Validation Errors](docs/screenshots/desktop-validation-errors.png)

### Tablet (`768px`)
![Tablet 2-Column Cards](docs/screenshots/tablet-list.png)

### Mobile (`375px`)
![Mobile 1-Column Cards](docs/screenshots/phone-list.png)

## Project Structure

```text
├── Dockerfile                       # Multi-stage build (React -> FastAPI static + API)
├── .dockerignore                    # Excludes local env, notes, and dev caches
├── docker-compose.yml               # Local PostgreSQL 16 + test DB init
├── docker/init-test-db.sql          # Creates patients_test database
├── .env.example                     # Backend & PostgreSQL env template
├── docs/screenshots/                # Desktop, tablet & mobile screenshots
├── backend/
│   ├── requirements.txt
│   ├── alembic.ini & alembic/       # Database migrations
│   ├── app/
│   │   ├── main.py                  # FastAPI app, CORS & router wiring
│   │   ├── core/                    # config.py, database.py, errors.py
│   │   └── features/
│   │       ├── patients/            # router, service, schemas, validators, models
│   │       ├── options/             # router, constants (single source of truth)
│   │       └── health/              # router
│   └── tests/                       # pytest suite (real PostgreSQL _test DB)
└── frontend/
    ├── .env.example                 # Frontend VITE_API_URL template
    ├── index.html & vite.config.js
    └── src/
        ├── App.jsx & main.jsx
        ├── api/                     # client.js & patients.js
        ├── utils/date.js            # IST date helpers & display formatting
        ├── components/              # Shared UI (Header, Dialog, StatusBadge, Toast, EmptyState)
        ├── features/                # dashboard, filters, patient-list, patient-form, delete-patient
        └── styles/                  # base.css + feature-specific stylesheets
```

## Getting Started (Local)

### 1. Start PostgreSQL

```bash
docker compose up -d --wait
```

### 2. Configure Environment Variables

Copy the example environment files:

```bash
cp .env.example .env
cp frontend/.env.example frontend/.env
```

### 3. Run the Backend

```bash
cd backend
python -m venv .venv
# Windows PowerShell: .\.venv\Scripts\Activate.ps1
# macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt

alembic upgrade head
uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```

- Swagger API Docs: `http://127.0.0.1:8000/docs`
- Run backend tests (requires `patients_test` database created by `docker-compose.yml`):

```bash
pytest -v
```

### 4. Run the Frontend

```bash
cd frontend
npm install
npm run dev
```

- App URL: `http://127.0.0.1:5173/`

## API Endpoints

| Method & Path | Purpose | Status |
| --- | --- | --- |
| `GET /api/health` | Server and PostgreSQL health check | `200` |
| `GET /api/options` | Dropdown option lists | `200` |
| `GET /api/patients` | List, search, filter, paginate (`20` per page) | `200` |
| `POST /api/patients` | Add a patient | `201` |
| `PUT /api/patients/{id}` | Edit a patient | `200` |
| `PATCH /api/patients/{id}/discharge` | Mark patient as Discharged (idempotent) | `200` |
| `DELETE /api/patients/{id}` | Soft-delete a patient (`deleted_at`) | `204` |
