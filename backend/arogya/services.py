from sqlalchemy import delete, literal, select, union_all, update

from .models import Measurement, Settings, Symptom


def record(session, model, payload):
    item = model(**payload.model_dump())
    session.add(item)
    session.commit()
    session.refresh(item)
    return serialize(item)


def serialize(item):
    result = {"id": item.id, "observed_at": item.observed_at, "created_at": item.created_at}
    if isinstance(item, Symptom):
        result.update(name=item.name, severity=item.severity, note=item.note)
    else:
        result.update(metric_type=item.metric_type, source=item.source, unit=item.unit)
        if item.metric_type == "blood_pressure":
            result.update(
                systolic=format(item.systolic, "f"), diastolic=format(item.diastolic, "f")
            )
        else:
            result["value"] = format(item.value, "f")
            if item.metric_type == "glucose":
                result["context"] = item.context
    return result


def remove(session, model, identifier):
    result = session.execute(delete(model).where(model.id == identifier))
    session.commit()
    return result.rowcount != 0


def timeline(session, limit, offset):
    # Paginate the combined read model before fetching the selected entity payloads.
    combined = union_all(
        *[
            select(model.id, model.observed_at, model.created_at, literal(kind).label("event_type"))
            for model, kind in ((Measurement, "measurement"), (Symptom, "symptom"))
        ]
    ).subquery()
    rows = session.execute(
        select(combined)
        .order_by(
            combined.c.observed_at.desc(),
            combined.c.created_at.desc(),
            combined.c.event_type.asc(),
            combined.c.id.asc(),
        )
        .limit(limit)
        .offset(offset)
    ).all()
    entities = {}
    for model, kind in ((Measurement, "measurement"), (Symptom, "symptom")):
        ids = [row.id for row in rows if row.event_type == kind]
        if ids:
            entities.update(
                {
                    (kind, item.id): item
                    for item in session.scalars(select(model).where(model.id.in_(ids)))
                }
            )
    items = []
    for row in rows:
        item = entities.get((row.event_type, row.id))
        if item is None:
            continue  # A concurrent deletion between the two reads is allowed.
        data = serialize(item)
        items.append(
            {
                "event_type": row.event_type,
                **{key: data.pop(key) for key in ("id", "observed_at", "created_at")},
                "data": data,
            }
        )
    return {"items": items, "limit": limit, "offset": offset}


def preferences(session, payload=None):
    if payload is None:
        return session.get_one(Settings, 1)
    statement = update(Settings).where(Settings.id == 1).values(**payload.model_dump())
    row = session.scalars(statement.returning(Settings)).one()
    session.commit()
    return row
