from collections.abc import Generator
from pathlib import Path
import sys

from alembic import command
from alembic.config import Config
from fastapi.testclient import TestClient
import pytest
from sqlalchemy import create_engine, text
from sqlalchemy.engine import make_url
from sqlalchemy.orm import Session, sessionmaker

BACKEND_DIR = Path(__file__).resolve().parents[1]
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

from app.core.config import TEST_DATABASE_URL  # noqa: E402
from app.core.database import get_db  # noqa: E402
from app.main import app  # noqa: E402

parsed_url = make_url(TEST_DATABASE_URL)
if not parsed_url.database or not parsed_url.database.endswith("_test"):
    raise RuntimeError(
        f"Refusing to run tests against '{parsed_url.database}': "
        "TEST_DATABASE_URL database name must end with '_test'."
    )

test_engine = create_engine(TEST_DATABASE_URL, pool_pre_ping=True)
TestingSessionLocal = sessionmaker(
    bind=test_engine, autocommit=False, autoflush=False
)


@pytest.fixture(scope="session", autouse=True)
def apply_migrations() -> None:
    """Build test database schema via Alembic migrations, never create_all."""
    alembic_cfg = Config(str(BACKEND_DIR / "alembic.ini"))
    alembic_cfg.set_main_option("script_location", str(BACKEND_DIR / "alembic"))
    alembic_cfg.set_main_option("sqlalchemy.url", TEST_DATABASE_URL)
    command.upgrade(alembic_cfg, "head")


@pytest.fixture(autouse=True)
def clean_patients_table() -> Generator[None, None, None]:
    """Reset the patients table before each test for isolation."""
    with test_engine.begin() as conn:
        conn.execute(text("TRUNCATE TABLE patients RESTART IDENTITY CASCADE"))
    yield


@pytest.fixture()
def db_session() -> Generator[Session, None, None]:
    session = TestingSessionLocal()
    try:
        yield session
    finally:
        session.close()


@pytest.fixture()
def client(db_session: Session) -> Generator[TestClient, None, None]:
    def override_get_db() -> Generator[Session, None, None]:
        yield db_session

    app.dependency_overrides[get_db] = override_get_db
    with TestClient(app, raise_server_exceptions=False) as test_client:
        yield test_client
    app.dependency_overrides.clear()
