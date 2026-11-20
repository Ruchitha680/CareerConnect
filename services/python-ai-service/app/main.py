from __future__ import annotations

import logging

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from starlette.exceptions import HTTPException as StarletteHTTPException
from starlette.responses import JSONResponse

from app.api.deps import require_identity
from app.api.health import router as health_router
from app.api.interviews import router as interviews_router
from app.api.resumes import router as resumes_router
from app.core.errors import ApiError
from app.core.middleware import (
    RateLimitMiddleware,
    RequestContextMiddleware,
    error_response,
    logger,
)
from app.core.security import JwksTokenVerifier, TokenVerifier
from app.core.settings import Settings
from app.repositories.history import HistoryRepository, MongoHistoryRepository
from app.services.provider import AIProvider, build_provider
from app.services.storage import LocalPdfStore

logging.basicConfig(level=logging.INFO, format="%(levelname)s %(name)s %(message)s")


def create_app(
    settings: Settings | None = None,
    verifier: TokenVerifier | None = None,
    history: HistoryRepository | None = None,
    provider: AIProvider | None = None,
) -> FastAPI:
    resolved = settings or Settings.from_env()
    app = FastAPI(title="CareerConnect AI Service", version="0.9.0")
    app.state.settings = resolved
    app.state.verifier = verifier or JwksTokenVerifier(resolved)
    app.state.history = history or MongoHistoryRepository(resolved)
    app.state.provider = provider or build_provider(resolved)
    app.state.store = LocalPdfStore(resolved)
    app.state.require_identity = require_identity

    app.add_middleware(RequestContextMiddleware)
    app.add_middleware(RateLimitMiddleware, settings=resolved)
    app.add_middleware(
        CORSMiddleware,
        allow_origins=[resolved.web_origin],
        allow_credentials=True,
        allow_methods=["GET", "POST", "OPTIONS"],
        allow_headers=["Authorization", "Content-Type", "X-Request-Id"],
        expose_headers=["X-Request-Id"],
    )

    @app.exception_handler(ApiError)
    async def api_error_handler(request: Request, error: ApiError) -> JSONResponse:
        return error_response(request, error)

    @app.exception_handler(RequestValidationError)
    async def validation_error_handler(
        request: Request, error: RequestValidationError
    ) -> JSONResponse:
        field_errors: dict[str, str] = {}
        for item in error.errors():
            location = ".".join(str(part) for part in item["loc"][1:]) or "body"
            field_errors[location] = item["msg"]
        return error_response(
            request,
            ApiError(
                422,
                "VALIDATION_ERROR",
                "Request validation failed",
                {"formErrors": list(field_errors.values()), "fieldErrors": field_errors},
            ),
        )

    @app.exception_handler(StarletteHTTPException)
    async def http_error_handler(
        request: Request, error: StarletteHTTPException
    ) -> JSONResponse:
        return error_response(
            request,
            ApiError(error.status_code, "HTTP_ERROR", str(error.detail)),
        )

    @app.exception_handler(Exception)
    async def unexpected_error_handler(request: Request, error: Exception) -> JSONResponse:
        logger.exception(
            "unhandled AI request error requestId=%s: %s",
            getattr(request.state, "request_id", "unknown"),
            error,
        )
        return error_response(request, ApiError(500, "INTERNAL_ERROR", "Something went wrong"))

    app.include_router(health_router)
    app.include_router(resumes_router)
    app.include_router(interviews_router)
    return app


app = create_app()
