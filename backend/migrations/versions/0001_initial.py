"""Initial measurements and symptoms schema."""

import sqlalchemy as sa
from alembic import op

revision = "0001"
down_revision = None
branch_labels = None
depends_on = None


def upgrade():
    def common():
        return [
            sa.Column("id", sa.Uuid(), primary_key=True),
            sa.Column("observed_at", sa.DateTime(timezone=True), nullable=False),
            sa.Column(
                "created_at",
                sa.DateTime(timezone=True),
                nullable=False,
                server_default=sa.func.now(),
            ),
        ]

    op.create_table(
        "measurements",
        *common(),
        sa.Column("metric_type", sa.String(30), nullable=False),
        sa.Column("source", sa.String(20), nullable=False),
        sa.Column("unit", sa.String(10), nullable=False),
        sa.Column("value", sa.Numeric(18, 6)),
        sa.Column("systolic", sa.Numeric(18, 6)),
        sa.Column("diastolic", sa.Numeric(18, 6)),
        sa.Column("context", sa.String(20)),
        sa.CheckConstraint("source = 'manual'"),
        sa.CheckConstraint(
            "(metric_type IN ('glucose', 'weight') AND value IS NOT NULL AND systolic IS NULL AND diastolic IS NULL) OR (metric_type = 'blood_pressure' AND value IS NULL AND systolic IS NOT NULL AND diastolic IS NOT NULL)"
        ),
        sa.CheckConstraint(
            "(metric_type = 'glucose' AND unit IN ('mg/dL', 'mmol/L')) OR (metric_type = 'weight' AND unit IN ('kg', 'lb')) OR (metric_type = 'blood_pressure' AND unit = 'mmHg')"
        ),
        sa.CheckConstraint(
            "context IS NULL OR (metric_type = 'glucose' AND context IN ('fasting', 'before_meal', 'after_meal', 'random'))"
        ),
    )
    op.create_table(
        "symptoms",
        *common(),
        sa.Column("name", sa.String(200), nullable=False),
        sa.Column("severity", sa.Integer(), nullable=False),
        sa.Column("note", sa.String(2000)),
        sa.CheckConstraint("severity BETWEEN 1 AND 5"),
    )
    for table in ("measurements", "symptoms"):
        op.create_index(f"ix_{table}_timeline", table, ["observed_at", "created_at", "id"])


def downgrade():
    op.drop_table("symptoms")
    op.drop_table("measurements")
