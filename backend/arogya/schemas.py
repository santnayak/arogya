import re
from datetime import datetime
from decimal import Decimal
from typing import Annotated, Literal
from uuid import UUID
from zoneinfo import available_timezones

from pydantic import (
    AwareDatetime,
    BaseModel,
    BeforeValidator,
    ConfigDict,
    Field,
    PlainSerializer,
    field_validator,
)


def decimal_input(value):
    if not isinstance(value, str) or not re.fullmatch(r"[+-]?[0-9]+(?:\.[0-9]+)?", value):
        raise ValueError("Expected decimal string")
    whole, _, fraction = value.lstrip("+-").partition(".")
    if len(whole.lstrip("0")) > 12 or len(fraction) > 6:
        raise ValueError("Decimal exceeds storage precision")
    return Decimal(value)


DecimalValue = Annotated[
    Decimal,
    BeforeValidator(decimal_input),
    PlainSerializer(lambda v: format(v, "f"), return_type=str),
]


def timestamp_input(value):
    if not isinstance(value, str) or not re.match(r"^\d{4}-\d{2}-\d{2}T", value):
        raise ValueError("Expected ISO 8601 timestamp")
    return value


ObservationTime = Annotated[AwareDatetime, BeforeValidator(timestamp_input)]


class Input(BaseModel):
    model_config = ConfigDict(extra="forbid")


class MeasurementInput(Input):
    observed_at: ObservationTime
    source: Literal["manual"] = "manual"


class Glucose(MeasurementInput):
    metric_type: Literal["glucose"]
    value: DecimalValue
    unit: Literal["mg/dL", "mmol/L"]
    context: Literal["fasting", "before_meal", "after_meal", "random"] | None = None


class Weight(MeasurementInput):
    metric_type: Literal["weight"]
    value: DecimalValue
    unit: Literal["kg", "lb"]


class BloodPressure(MeasurementInput):
    metric_type: Literal["blood_pressure"]
    systolic: DecimalValue
    diastolic: DecimalValue
    unit: Literal["mmHg"]


MeasurementRequest = Annotated[Glucose | Weight | BloodPressure, Field(discriminator="metric_type")]


class SymptomInput(Input):
    name: str = Field(min_length=1, max_length=200)
    severity: int = Field(strict=True, ge=1, le=5)
    observed_at: ObservationTime
    note: str | None = Field(default=None, max_length=2000)

    @field_validator("name")
    @classmethod
    def nonblank(cls, value):
        if not value.strip():
            raise ValueError("Name must not be blank")
        return value


class Metadata(BaseModel):
    id: UUID
    observed_at: datetime
    created_at: datetime


class GlucoseResponse(Glucose, Metadata):
    observed_at: AwareDatetime


class WeightResponse(Weight, Metadata):
    observed_at: AwareDatetime


class BloodPressureResponse(BloodPressure, Metadata):
    observed_at: AwareDatetime


MeasurementResponse = Annotated[
    GlucoseResponse | WeightResponse | BloodPressureResponse, Field(discriminator="metric_type")
]


class SymptomResponse(SymptomInput, Metadata):
    observed_at: AwareDatetime


class GlucoseData(Input):
    metric_type: Literal["glucose"]
    source: Literal["manual"]
    unit: Literal["mg/dL", "mmol/L"]
    value: str
    context: Literal["fasting", "before_meal", "after_meal", "random"] | None


class WeightData(Input):
    metric_type: Literal["weight"]
    source: Literal["manual"]
    unit: Literal["kg", "lb"]
    value: str


class BloodPressureData(Input):
    metric_type: Literal["blood_pressure"]
    source: Literal["manual"]
    unit: Literal["mmHg"]
    systolic: str
    diastolic: str


class SymptomData(Input):
    name: str
    severity: int
    note: str | None


class MeasurementEvent(Metadata):
    event_type: Literal["measurement"]
    data: Annotated[
        GlucoseData | WeightData | BloodPressureData, Field(discriminator="metric_type")
    ]


class SymptomEvent(Metadata):
    event_type: Literal["symptom"]
    data: SymptomData


class Timeline(BaseModel):
    items: list[Annotated[MeasurementEvent | SymptomEvent, Field(discriminator="event_type")]]
    limit: int
    offset: int


class TimelineQuery(Input):
    limit: int = Field(default=50, ge=1, le=200)
    offset: int = Field(default=0, ge=0)


class Health(BaseModel):
    status: Literal["ok", "unavailable"]


class DashboardQuery(Input):
    start: ObservationTime = Field(alias="from")
    end: ObservationTime = Field(alias="to")

    @field_validator("end")
    @classmethod
    def interval(cls, value, info):
        if "start" in info.data and info.data["start"] >= value:
            raise ValueError("Start must precede end")
        return value


class Statistics(BaseModel):
    mean: str
    min: str
    max: str


class ScalarStatistics(BaseModel):
    value: Statistics


class PressureStatistics(BaseModel):
    systolic: Statistics
    diastolic: Statistics


class LatestScalar(BaseModel):
    id: UUID
    observed_at: AwareDatetime
    value: str


class LatestPressure(BaseModel):
    id: UUID
    observed_at: AwareDatetime
    systolic: str
    diastolic: str


class ScalarSummary(BaseModel):
    metric_type: Literal["glucose", "weight"]
    unit: str
    count: int
    latest: LatestScalar
    statistics: ScalarStatistics


class PressureSummary(BaseModel):
    metric_type: Literal["blood_pressure"]
    unit: Literal["mmHg"]
    count: int
    latest: LatestPressure
    statistics: PressureStatistics


class LatestSymptom(BaseModel):
    observed_at: AwareDatetime
    severity: int


class SymptomSummary(BaseModel):
    name: str
    count: int
    latest: LatestSymptom


class Dashboard(BaseModel):
    start: AwareDatetime = Field(alias="from")
    end: AwareDatetime = Field(alias="to")
    measurement_count: int
    symptom_count: int
    measurements: list[Annotated[ScalarSummary | PressureSummary, Field(discriminator="metric_type")]]
    symptoms: list[SymptomSummary]


class Settings(BaseModel):
    model_config = ConfigDict(extra="forbid", from_attributes=True)

    language: Literal["en"]
    clock: Literal["12", "24"]
    time_zone: str | None
    weight: Literal["kg", "lb"]
    glucose: Literal["mg/dL", "mmol/L"]
    blood_pressure: Literal["mmHg"]

    @field_validator("time_zone")
    @classmethod
    def validate_zone(cls, value):
        if value is not None and value not in available_timezones():
            raise ValueError("Invalid time zone")
        return value
