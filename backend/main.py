"""Run from the project root with uvicorn backend.main:app --reload."""

from contextlib import asynccontextmanager
from pathlib import Path

from dotenv import load_dotenv

from fastapi import FastAPI
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse

from . import applications, auth
from .database import connect_database


@asynccontextmanager
async def lifespan(app: FastAPI):
    load_dotenv(Path(__file__).with_name(".env"))
    app.state.jwt_secret, app.state.jwt_lifetime = auth.load_jwt_settings()
    async with connect_database() as database:
        app.state.database = database
        try:
            yield
        finally:
            app.state.database = None


app = FastAPI(title="Launchpad API", version="0.1.0", lifespan=lifespan)


@app.exception_handler(RequestValidationError)
async def validation_error(request, error):
    # Default validation errors can echo submitted passwords in the input field.
    details = [
        {"loc": item["loc"], "msg": item["msg"], "type": item["type"]}
        for item in error.errors()
    ]
    return JSONResponse(status_code=422, content={"detail": details})


app.include_router(auth.router)
app.include_router(applications.router)
