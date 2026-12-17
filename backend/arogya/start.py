import logging

import uvicorn
from alembic import command
from alembic.config import Config

from .main import create_app


def main():
    try:
        command.upgrade(Config("alembic.ini"), "head")
        app = create_app()
    except Exception:  # Never expose migration failures containing credentials or health data.
        logging.getLogger(__name__).error(
            "Startup failed: check database configuration and migrations"
        )
        raise SystemExit(1) from None
    uvicorn.run(app, host="0.0.0.0", port=8000, access_log=False, log_level="critical")


if __name__ == "__main__":
    main()
