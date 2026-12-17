from typing import Annotated
from uuid import UUID

from fastapi import Depends, FastAPI, HTTPException, Query, Request, Response
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from sqlalchemy import text
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session

from . import schemas, services
from .dashboard import dashboard
from .db import make_engine, session_dependency
from .models import Measurement, Symptom


def create_app(engine=None):
    engine = engine if engine is not None else make_engine()
    app = FastAPI(title="Arogya", version="0.1.0")
    app.state.engine = engine
    get_session = session_dependency(engine)

    @app.exception_handler(RequestValidationError)
    async def validation_error(request, exc):
        # Even validator messages/locations can contain user-supplied data.
        known = {
            "body",
            "query",
            "path",
            "id",
            "name",
            "severity",
            "note",
            "observed_at",
            "metric_type",
            "unit",
            "source",
            "context",
            "value",
            "systolic",
            "diastolic",
            "limit",
            "offset",
            "from",
            "to",
            "glucose",
            "weight",
            "blood_pressure",
        }
        return JSONResponse(
            status_code=422,
            content={
                "detail": [
                    {
                        "loc": [part if part in known else "field" for part in error["loc"]],
                        "msg": "Invalid or missing field",
                    }
                    for error in exc.errors()
                ]
            },
        )

    @app.exception_handler(Exception)
    async def unexpected_error(request, exc):
        return JSONResponse(status_code=500, content={"detail": "Internal server error"})

    @app.get("/health", response_model=schemas.Health)
    def health():
        try:
            with engine.connect() as connection:
                connection.execute(text("SELECT 1"))
            return {"status": "ok"}
        except SQLAlchemyError:
            return JSONResponse(status_code=503, content={"status": "unavailable"})

    @app.get("/api/v1/settings", response_model=schemas.Settings)
    def get_settings(session: Annotated[Session, Depends(get_session)]):
        return services.preferences(session)

    @app.put("/api/v1/settings", response_model=schemas.Settings)
    def save_settings(payload: schemas.Settings, session: Annotated[Session, Depends(get_session)]):
        return services.preferences(session, payload)

    @app.post("/api/v1/measurements", status_code=201, response_model=schemas.MeasurementResponse)
    def measurement(
        payload: schemas.MeasurementRequest, session: Annotated[Session, Depends(get_session)]
    ):
        return services.record(session, Measurement, payload)

    @app.post("/api/v1/symptoms", status_code=201, response_model=schemas.SymptomResponse)
    def symptom(payload: schemas.SymptomInput, session: Annotated[Session, Depends(get_session)]):
        return services.record(session, Symptom, payload)

    @app.get("/api/v1/timeline", response_model=schemas.Timeline)
    def history(
        params: Annotated[schemas.TimelineQuery, Query()],
        session: Annotated[Session, Depends(get_session)],
    ):
        return services.timeline(session, params.limit, params.offset)

    @app.delete("/api/v1/measurements/{id}", status_code=204)
    def delete_measurement(id: UUID, session: Annotated[Session, Depends(get_session)]):
        if not services.remove(session, Measurement, id):
            raise HTTPException(404, "Record not found")
        return Response(status_code=204)

    @app.delete("/api/v1/symptoms/{id}", status_code=204)
    def delete_symptom(id: UUID, session: Annotated[Session, Depends(get_session)]):
        if not services.remove(session, Symptom, id):
            raise HTTPException(404, "Record not found")
        return Response(status_code=204)

    @app.get("/api/v1/dashboard", response_model=schemas.Dashboard)
    def summary(
        request: Request,
        start: Annotated[schemas.ObservationTime, Query(alias="from")],
        end: Annotated[schemas.ObservationTime, Query(alias="to")],
        session: Annotated[Session, Depends(get_session)],
    ):
        extra = set(request.query_params.keys()) - {"from", "to"}
        if extra:
            raise RequestValidationError(
                [
                    {
                        "loc": ("query", param),
                        "msg": "Extra inputs are not permitted",
                        "type": "extra_forbidden",
                    }
                    for param in extra
                ]
            )
        if start >= end:
            raise RequestValidationError(
                [
                    {
                        "loc": ("query", "to"),
                        "msg": "Start must precede end",
                        "type": "value_error",
                    }
                ]
            )
        return dashboard(session, start, end)

    return app
