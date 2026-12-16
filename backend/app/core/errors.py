import logging

from fastapi import FastAPI, Request, status
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse

logger = logging.getLogger(__name__)


class PatientNotFoundError(Exception):
    """Raised when a patient does not exist or has been soft-deleted."""


def register_exception_handlers(app: FastAPI) -> None:
    """Attach global 422, 404, and 500 JSON exception handlers to the app."""

    @app.exception_handler(RequestValidationError)
    async def validation_exception_handler(
        request: Request, exc: RequestValidationError
    ) -> JSONResponse:
        errors: dict[str, str] = {}
        for err in exc.errors():
            err_type = err.get("type", "")
            loc = err.get("loc", ())
            msg = err.get("msg", "Invalid value")
            if msg.startswith("Value error, "):
                msg = msg[len("Value error, ") :]

            if err_type == "json_invalid":
                errors["body"] = "Invalid JSON request body"
                continue

            if loc and loc[0] == "body":
                field = str(loc[1]) if len(loc) > 1 else "body"
                if field == "body" and err_type == "model_type":
                    msg = "Invalid JSON request body"
                errors.setdefault(field, msg)
            elif loc and loc[0] == "query":
                field = str(loc[1]) if len(loc) > 1 else "query"
                if field == "page":
                    msg = "Page must be a positive integer"
                errors.setdefault(field, msg)
            elif loc and loc[0] == "path":
                field = str(loc[1]) if len(loc) > 1 else "path"
                errors.setdefault(field, msg)
            else:
                errors.setdefault("body", msg)

        return JSONResponse(
            status_code=422,
            content={"detail": "Validation failed", "errors": errors},
        )

    @app.exception_handler(PatientNotFoundError)
    async def patient_not_found_handler(
        request: Request, exc: PatientNotFoundError
    ) -> JSONResponse:
        return JSONResponse(
            status_code=status.HTTP_404_NOT_FOUND,
            content={"detail": "Patient not found"},
        )

    @app.exception_handler(Exception)
    async def unhandled_exception_handler(
        request: Request, exc: Exception
    ) -> JSONResponse:
        logger.exception(
            "Unhandled error while processing %s %s", request.method, request.url.path
        )
        return JSONResponse(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            content={"detail": "Internal server error"},
        )
