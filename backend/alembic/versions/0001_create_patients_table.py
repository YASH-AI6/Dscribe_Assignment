"""create patients table

Revision ID: 0001_create_patients_table
Revises:
Create Date: 2026-12-16
"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa

revision: str = "0001_create_patients_table"
down_revision: Union[str, Sequence[str], None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.execute("CREATE EXTENSION IF NOT EXISTS pg_trgm")

    op.create_table(
        "patients",
        sa.Column("id", sa.Integer(), autoincrement=True, nullable=False),
        sa.Column("name", sa.String(length=100), nullable=False),
        sa.Column("age", sa.Integer(), nullable=False),
        sa.Column("gender", sa.String(length=20), nullable=False),
        sa.Column("ward", sa.String(length=50), nullable=False),
        sa.Column("department", sa.String(length=100), nullable=False),
        sa.Column("doctor", sa.String(length=100), nullable=False),
        sa.Column("admission_date", sa.Date(), nullable=False),
        sa.Column(
            "status",
            sa.String(length=20),
            server_default="Admitted",
            nullable=False,
        ),
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("now()"),
            nullable=False,
        ),
        sa.Column(
            "updated_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("now()"),
            nullable=False,
        ),
        sa.Column("deleted_at", sa.DateTime(timezone=True), nullable=True),
        sa.CheckConstraint("age >= 0 AND age <= 120", name="ck_patients_age_range"),
        sa.CheckConstraint(
            "status IN ('Admitted', 'Discharged')", name="ck_patients_status_valid"
        ),
        sa.PrimaryKeyConstraint("id"),
    )

    op.create_index(
        "ix_patients_name_trgm",
        "patients",
        ["name"],
        unique=False,
        postgresql_using="gin",
        postgresql_ops={"name": "gin_trgm_ops"},
    )
    op.create_index("ix_patients_ward", "patients", ["ward"], unique=False)
    op.create_index(
        "ix_patients_department", "patients", ["department"], unique=False
    )
    op.create_index("ix_patients_doctor", "patients", ["doctor"], unique=False)
    op.create_index(
        "ix_patients_admission_date", "patients", ["admission_date"], unique=False
    )


def downgrade() -> None:
    op.drop_index("ix_patients_admission_date", table_name="patients")
    op.drop_index("ix_patients_doctor", table_name="patients")
    op.drop_index("ix_patients_department", table_name="patients")
    op.drop_index("ix_patients_ward", table_name="patients")
    op.drop_index(
        "ix_patients_name_trgm", table_name="patients", postgresql_using="gin"
    )
    op.drop_table("patients")
