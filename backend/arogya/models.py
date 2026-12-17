from datetime import datetime
from decimal import Decimal
from uuid import UUID, uuid4

from sqlalchemy import CheckConstraint, DateTime, Index, Numeric, String, func
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column


class Base(DeclarativeBase):
    pass


class Record:
    id: Mapped[UUID] = mapped_column(primary_key=True, default=uuid4)
    observed_at: Mapped[datetime] = mapped_column(DateTime(timezone=True))
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())


class Measurement(Record, Base):
    __tablename__ = "measurements"
    metric_type: Mapped[str] = mapped_column(String(30))
    source: Mapped[str] = mapped_column(String(20))
    unit: Mapped[str] = mapped_column(String(10))
    value: Mapped[Decimal | None] = mapped_column(Numeric(18, 6))
    systolic: Mapped[Decimal | None] = mapped_column(Numeric(18, 6))
    diastolic: Mapped[Decimal | None] = mapped_column(Numeric(18, 6))
    context: Mapped[str | None] = mapped_column(String(20))
    __table_args__ = (
        CheckConstraint("source = 'manual'"),
        CheckConstraint(
            "(metric_type IN ('glucose', 'weight') AND value IS NOT NULL AND systolic IS NULL AND diastolic IS NULL) OR (metric_type = 'blood_pressure' AND value IS NULL AND systolic IS NOT NULL AND diastolic IS NOT NULL)"
        ),
        CheckConstraint(
            "(metric_type = 'glucose' AND unit IN ('mg/dL', 'mmol/L')) OR (metric_type = 'weight' AND unit IN ('kg', 'lb')) OR (metric_type = 'blood_pressure' AND unit = 'mmHg')"
        ),
        CheckConstraint(
            "context IS NULL OR (metric_type = 'glucose' AND context IN ('fasting', 'before_meal', 'after_meal', 'random'))"
        ),
        Index("ix_measurements_timeline", "observed_at", "created_at", "id"),
    )


class Symptom(Record, Base):
    __tablename__ = "symptoms"
    name: Mapped[str] = mapped_column(String(200))
    severity: Mapped[int]
    note: Mapped[str | None] = mapped_column(String(2000))
    __table_args__ = (
        CheckConstraint("severity BETWEEN 1 AND 5"),
        Index("ix_symptoms_timeline", "observed_at", "created_at", "id"),
    )


class Settings(Base):
    __tablename__ = "settings"
    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=False)
    language: Mapped[str]
    clock: Mapped[str]
    time_zone: Mapped[str | None]
    weight: Mapped[str]
    glucose: Mapped[str]
    blood_pressure: Mapped[str]
    __table_args__ = (CheckConstraint("id = 1"),)
