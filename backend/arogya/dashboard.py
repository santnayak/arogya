"""Deterministic summaries of recorded facts from a single PostgreSQL snapshot."""
from collections import defaultdict
from decimal import Decimal, ROUND_HALF_UP, localcontext

from sqlalchemy import select

from .models import Measurement, Symptom


def statistics(values):
    with localcontext() as context:
        context.prec = 40
        mean = (sum(values) / len(values)).quantize(Decimal("0.000001"), rounding=ROUND_HALF_UP)
    return {"mean": format(mean, "f"), "min": format(min(values), "f"),
            "max": format(max(values), "f")}


def dashboard(session, start, end):
    # Isolation must be set before the first statement in this fresh request session.
    session.connection(execution_options={"isolation_level": "REPEATABLE READ"})
    measurements = session.scalars(select(Measurement).where(
        Measurement.observed_at >= start, Measurement.observed_at < end)).all()
    symptoms = session.scalars(select(Symptom).where(
        Symptom.observed_at >= start, Symptom.observed_at < end)).all()
    groups = defaultdict(list)
    for item in measurements:
        groups[(item.metric_type, item.unit)].append(item)
    summaries = []
    latest_key = lambda item: (item.observed_at, item.created_at, item.id.int)
    for (metric, unit), records in sorted(groups.items()):
        latest = max(records, key=latest_key)
        fields = ("systolic", "diastolic") if metric == "blood_pressure" else ("value",)
        summaries.append({
            "metric_type": metric, "unit": unit, "count": len(records),
            "latest": {"id": latest.id, "observed_at": latest.observed_at,
                       **{field: format(getattr(latest, field), "f") for field in fields}},
            "statistics": {field: statistics([getattr(item, field) for item in records])
                           for field in fields},
        })
    symptom_groups = defaultdict(list)
    for item in symptoms:
        symptom_groups[item.name].append(item)
    symptom_summaries = []
    for name, records in sorted(symptom_groups.items(), key=lambda group: (-len(group[1]), group[0])):
        latest = max(records, key=latest_key)
        symptom_summaries.append({"name": name, "count": len(records),
                                 "latest": {"observed_at": latest.observed_at,
                                            "severity": latest.severity}})
    return {"from": start, "to": end, "measurement_count": len(measurements),
            "symptom_count": len(symptoms), "measurements": summaries,
            "symptoms": symptom_summaries}
