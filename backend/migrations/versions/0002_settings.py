"""Add preferences for the single-user deployment."""

import sqlalchemy as sa
from alembic import op

revision = "0002"
down_revision = "0001"
branch_labels = None
depends_on = None


def upgrade():
    settings = op.create_table(
        "settings",
        sa.Column("id", sa.Integer, primary_key=True, autoincrement=False),
        sa.Column("language", sa.String, nullable=False),
        sa.Column("clock", sa.String, nullable=False),
        sa.Column("time_zone", sa.String, nullable=True),
        sa.Column("weight", sa.String, nullable=False),
        sa.Column("glucose", sa.String, nullable=False),
        sa.Column("blood_pressure", sa.String, nullable=False),
        sa.CheckConstraint("id = 1"),
    )
    op.bulk_insert(
        settings,
        [
            {
                "id": 1,
                "language": "en",
                "clock": "24",
                "time_zone": None,
                "weight": "kg",
                "glucose": "mg/dL",
                "blood_pressure": "mmHg",
            }
        ],
    )


def downgrade():
    op.drop_table("settings")
