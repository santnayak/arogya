from datetime import datetime
from decimal import Decimal
from unittest.mock import patch
from uuid import UUID, uuid4

import pytest
from arogya.main import create_app
from arogya.models import Measurement, Symptom
from fastapi.testclient import TestClient
from sqlalchemy import text
from sqlalchemy.exc import OperationalError
from sqlalchemy.orm import Session

TIME = "2026-09-29T07:30:00+02:00"


def measurement(**changes):
    return {
        "metric_type": "glucose",
        "value": "100.25",
        "unit": "mg/dL",
        "observed_at": TIME,
        **changes,
    }


def symptom(**changes):
    return {"name": "tiredness", "severity": 3, "observed_at": TIME, **changes}


@pytest.mark.parametrize(
    "metric,unit,values",
    [
        ("glucose", "mg/dL", {"value": "100.25"}),
        ("glucose", "mmol/L", {"value": "5.125"}),
        ("weight", "kg", {"value": "70.123456"}),
        ("weight", "lb", {"value": "150"}),
        ("blood_pressure", "mmHg", {"systolic": "120", "diastolic": "80"}),
    ],
)
def test_measurements(client, engine, metric, unit, values):
    payload = {"metric_type": metric, "unit": unit, "observed_at": TIME, **values}
    response = client.post("/api/v1/measurements", json=payload)
    assert response.status_code == 201, response.text
    data = response.json()
    identifier = UUID(data["id"])
    assert data["source"] == "manual"
    assert datetime.fromisoformat(data["observed_at"]) == datetime.fromisoformat(TIME)
    assert datetime.fromisoformat(data["created_at"]).tzinfo
    with Session(engine) as session:
        stored = session.get(Measurement, identifier)
        for key, value in values.items():
            assert getattr(stored, key) == Decimal(value)
            assert Decimal(data[key]) == Decimal(value)
    with TestClient(create_app(engine)) as restarted:
        assert restarted.get("/api/v1/timeline").json()["items"][0]["id"] == str(identifier)


@pytest.mark.parametrize(
    "changes",
    [
        {"unit": "kg"},
        {"source": "vendor"},
        {"metric_type": "temperature"},
        {"value": 12},
        {"value": True},
        {"value": "NaN"},
        {"value": "Infinity"},
        {"value": "1e2"},
        {"value": "1.0000001"},
        {"value": "1000000000000"},
        {"observed_at": "2026-09-29T07:30:00"},
        {"context": "inferred"},
        {"systolic": "120"},
        {"unknown": "PRIVATE-SENTINEL"},
    ],
)
def test_measurement_validation(client, changes):
    response = client.post("/api/v1/measurements", json=measurement(**changes))
    assert response.status_code == 422
    assert "PRIVATE-SENTINEL" not in response.text
    assert client.get("/api/v1/timeline").json()["items"] == []


def test_required_and_cross_metric_fields(client):
    for field in ("metric_type", "value", "unit", "observed_at"):
        payload = measurement()
        del payload[field]
        assert client.post("/api/v1/measurements", json=payload).status_code == 422
    assert (
        client.post(
            "/api/v1/measurements",
            json={
                "metric_type": "blood_pressure",
                "unit": "mmHg",
                "systolic": "120",
                "observed_at": TIME,
            },
        ).status_code
        == 422
    )
    assert (
        client.post(
            "/api/v1/measurements", json=measurement(metric_type="weight", unit="kg", context=None)
        ).status_code
        == 422
    )


def test_context_unusual_values_and_duplicates(client):
    for context in (None, "fasting", "before_meal", "after_meal", "random"):
        data = client.post(
            "/api/v1/measurements", json=measurement(value="-999", context=context)
        ).json()
        assert data["context"] == context
    first = client.post("/api/v1/measurements", json=measurement()).json()
    second = client.post("/api/v1/measurements", json=measurement()).json()
    assert first["id"] != second["id"]


@pytest.mark.parametrize("severity", [1, 2, 3, 4, 5])
@pytest.mark.parametrize("note", [None, "", "Synthetic café 痛み"])
def test_symptoms(client, engine, severity, note):
    response = client.post(
        "/api/v1/symptoms", json=symptom(name="  痛み  ", severity=severity, note=note)
    )
    assert response.status_code == 201
    data = response.json()
    assert data["name"] == "  痛み  " and data["note"] == note
    with Session(engine) as session:
        stored = session.get(Symptom, UUID(data["id"]))
        assert stored.name == data["name"] and stored.severity == severity
    assert client.post("/api/v1/symptoms", json=symptom()).json()["note"] is None


@pytest.mark.parametrize(
    "changes",
    [
        {"name": " "},
        {"name": "x" * 201},
        {"note": "x" * 2001},
        {"severity": 0},
        {"severity": 6},
        {"severity": True},
        {"severity": "3"},
        {"severity": 3.0},
        {"observed_at": "2026-01-01T00:00:00"},
        {"other": "secret"},
    ],
)
def test_symptom_validation(client, changes):
    assert client.post("/api/v1/symptoms", json=symptom(**changes)).status_code == 422
    assert client.get("/api/v1/timeline").json()["items"] == []


def test_timeline_order_and_pages(client, engine):
    for hour in (8, 6, 9):
        client.post(
            "/api/v1/measurements", json=measurement(observed_at=f"2026-09-29T0{hour}:00:00Z")
        )
        client.post("/api/v1/symptoms", json=symptom(observed_at=f"2026-09-29T0{hour}:00:00Z"))
    # Force equal creation times to exercise entity and UUID tie-breakers.
    with engine.begin() as connection:
        for table in ("measurements", "symptoms"):
            connection.execute(text(f"UPDATE {table} SET created_at = '2026-09-29T12:00:00Z'"))
    items = client.get("/api/v1/timeline").json()["items"]
    assert len(items) == 6
    expected = sorted(
        items,
        key=lambda i: (
            -datetime.fromisoformat(i["observed_at"]).timestamp(),
            -datetime.fromisoformat(i["created_at"]).timestamp(),
            i["event_type"],
            UUID(i["id"]).int,
        ),
    )
    assert items == expected
    pages = [
        item
        for offset in (0, 2, 4)
        for item in client.get(f"/api/v1/timeline?limit=2&offset={offset}").json()["items"]
    ]
    assert pages == items
    assert client.get("/api/v1/timeline?offset=100").json()["items"] == []


@pytest.mark.parametrize("query", ["limit=0", "limit=201", "offset=-1", "limit=x", "unknown=1"])
def test_timeline_validation(client, query):
    assert client.get("/api/v1/timeline?" + query).status_code == 422


@pytest.mark.parametrize("kind,payload", [("measurements", measurement()), ("symptoms", symptom())])
def test_delete(client, engine, kind, payload):
    identifier = client.post("/api/v1/" + kind, json=payload).json()["id"]
    other = "symptoms" if kind == "measurements" else "measurements"
    assert client.delete(f"/api/v1/{other}/{identifier}").status_code == 404
    assert client.delete(f"/api/v1/{kind}/{identifier}").status_code == 204
    assert client.delete(f"/api/v1/{kind}/{identifier}").status_code == 404
    assert client.delete(f"/api/v1/{kind}/{uuid4()}").status_code == 404
    assert client.delete(f"/api/v1/{kind}/bad-id").status_code == 422
    assert client.get("/api/v1/timeline").json()["items"] == []
    with TestClient(create_app(engine)) as restarted:
        assert restarted.get("/api/v1/timeline").json()["items"] == []


def test_safe_failures_and_rollback(client, engine, caplog):
    identifier = client.post("/api/v1/symptoms", json=symptom(name="PRIVATE-SENTINEL")).json()["id"]
    with patch.object(Session, "commit", side_effect=RuntimeError("PRIVATE-SENTINEL")):
        created = client.post("/api/v1/measurements", json=measurement())
        deleted = client.delete(f"/api/v1/symptoms/{identifier}")
        assert created.status_code == deleted.status_code == 500
        assert "PRIVATE-SENTINEL" not in created.text + deleted.text
    assert len(client.get("/api/v1/timeline").json()["items"]) == 1
    assert "PRIVATE-SENTINEL" not in caplog.text


def test_health(client, engine):
    assert client.get("/health").json() == {"status": "ok"}
    with patch.object(engine, "connect", side_effect=OperationalError("private", {}, Exception())):
        response = client.get("/health")
        assert response.status_code == 503
        assert response.json() == {"status": "unavailable"}


def test_missing_configuration(monkeypatch):
    monkeypatch.delenv("DB_PASSWORD")
    with pytest.raises(RuntimeError, match="Required database configuration is missing"):
        create_app()


@pytest.mark.parametrize("bad_time", [12345, "2026-09-29", None])
def test_timestamp_requires_iso_string(client, bad_time):
    for route, payload in (
        ("measurements", measurement(observed_at=bad_time)),
        ("symptoms", symptom(observed_at=bad_time)),
    ):
        assert client.post(f"/api/v1/{route}", json=payload).status_code == 422


def test_equal_instants_and_uuid_tiebreaker(client, engine):
    first = client.post("/api/v1/measurements", json=measurement()).json()
    second = client.post(
        "/api/v1/measurements", json=measurement(observed_at="2026-09-29T05:30:00Z")
    ).json()
    with engine.begin() as connection:
        connection.execute(text("UPDATE measurements SET created_at = '2026-09-29T12:00:00Z'"))
    items = client.get("/api/v1/timeline").json()["items"]
    assert [i["id"] for i in items] == sorted([first["id"], second["id"]])
    assert items[0]["observed_at"] == items[1]["observed_at"]


def test_delete_preserves_other_records(client):
    first = client.post("/api/v1/symptoms", json=symptom()).json()
    second = client.post("/api/v1/symptoms", json=symptom(name="headache")).json()
    assert client.delete(f"/api/v1/symptoms/{first['id']}").status_code == 204
    assert [i["id"] for i in client.get("/api/v1/timeline").json()["items"]] == [second["id"]]


def test_migration_reversible_and_matches_models(client, engine):
    from alembic import command
    from alembic.autogenerate import compare_metadata
    from alembic.config import Config
    from alembic.migration import MigrationContext
    from arogya.models import Base
    from sqlalchemy import inspect

    with engine.connect() as connection:
        assert compare_metadata(MigrationContext.configure(connection), Base.metadata) == []
    command.downgrade(Config("alembic.ini"), "base")
    assert "measurements" not in inspect(engine).get_table_names()
    assert "symptoms" not in inspect(engine).get_table_names()
    command.upgrade(Config("alembic.ini"), "head")
    assert client.get("/api/v1/timeline").json()["items"] == []


def test_dashboard_endpoint_statistics_and_validation(client):
    # Setup data
    client.post("/api/v1/measurements", json=measurement(value="100.00", observed_at="2026-10-25T10:00:00Z"))
    client.post("/api/v1/measurements", json=measurement(value="120.00", observed_at="2026-10-26T10:00:00Z"))
    client.post("/api/v1/symptoms", json=symptom(name="headache", severity=4, observed_at="2026-10-26T12:00:00Z"))

    # Valid interval
    resp = client.get("/api/v1/dashboard?from=2026-10-24T00:00:00Z&to=2026-10-28T00:00:00Z")
    assert resp.status_code == 200, resp.text
    data = resp.json()
    assert data["measurement_count"] == 2
    assert data["symptom_count"] == 1
    assert len(data["measurements"]) == 1
    glucose = data["measurements"][0]
    assert glucose["metric_type"] == "glucose"
    assert glucose["count"] == 2
    assert glucose["statistics"]["value"]["min"] == "100.000000"
    assert glucose["statistics"]["value"]["max"] == "120.000000"
    assert glucose["statistics"]["value"]["mean"] == "110.000000"
    assert len(data["symptoms"]) == 1
    assert data["symptoms"][0]["name"] == "headache"
    assert data["symptoms"][0]["count"] == 1

    # Missing parameters -> 422
    assert client.get("/api/v1/dashboard?from=2026-10-24T00:00:00Z").status_code == 422
    assert client.get("/api/v1/dashboard?to=2026-10-28T00:00:00Z").status_code == 422

    # Inverted range -> 422
    assert client.get("/api/v1/dashboard?from=2026-10-28T00:00:00Z&to=2026-10-24T00:00:00Z").status_code == 422
    assert client.get("/api/v1/dashboard?from=2026-10-24T00:00:00Z&to=2026-10-24T00:00:00Z").status_code == 422

    # Malformed timestamp -> 422
    assert client.get("/api/v1/dashboard?from=bad-timestamp&to=2026-10-28T00:00:00Z").status_code == 422

    # Unknown parameter -> 422
    assert client.get("/api/v1/dashboard?from=2026-10-24T00:00:00Z&to=2026-10-28T00:00:00Z&extra=1").status_code == 422
