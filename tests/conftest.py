import os

import pytest
from alembic import command
from alembic.config import Config
from arogya.db import make_engine
from arogya.main import create_app
from arogya.models import Measurement, Symptom
from fastapi.testclient import TestClient
from sqlalchemy import delete


@pytest.fixture(scope="session")
def engine():
    # Refuse destructive setup unless explicitly pointed at the dedicated test service.
    if os.environ.get("DB_NAME") != "arogya_test" or os.environ.get("DB_HOST") != "test-db":
        pytest.fail("Tests require the isolated Compose test-db service")
    command.upgrade(Config("alembic.ini"), "head")
    db = make_engine()
    yield db
    db.dispose()


@pytest.fixture
def client(engine):
    with engine.begin() as connection:
        connection.execute(delete(Measurement))
        connection.execute(delete(Symptom))
    with TestClient(create_app(engine), raise_server_exceptions=False) as api:
        yield api
