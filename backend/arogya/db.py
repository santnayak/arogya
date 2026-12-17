import os

from sqlalchemy import create_engine
from sqlalchemy.engine import URL
from sqlalchemy.orm import sessionmaker


def database_url():
    names = ("DB_HOST", "DB_USER", "DB_PASSWORD", "DB_NAME")
    if any(not os.environ.get(name) for name in names):
        raise RuntimeError("Required database configuration is missing")
    return URL.create(
        "postgresql+psycopg",
        host=os.environ["DB_HOST"],
        username=os.environ["DB_USER"],
        password=os.environ["DB_PASSWORD"],
        database=os.environ["DB_NAME"],
    )


def make_engine():
    return create_engine(
        database_url(),
        pool_pre_ping=True,
        hide_parameters=True,
        connect_args={"connect_timeout": 3},
    )


def session_dependency(engine):
    factory = sessionmaker(engine, expire_on_commit=False)

    def get_session():
        with factory() as session:
            yield session

    return get_session
