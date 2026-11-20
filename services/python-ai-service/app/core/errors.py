from __future__ import annotations

from typing import Any


class ApiError(Exception):
    def __init__(
        self,
        status: int,
        code: str,
        message: str,
        details: dict[str, Any] | None = None,
    ) -> None:
        super().__init__(message)
        self.status = status
        self.code = code
        self.message = message
        self.details = details


def bad_request(message: str, details: dict[str, Any] | None = None) -> ApiError:
    return ApiError(400, "VALIDATION_ERROR", message, details)


def unauthenticated(message: str = "Authentication is required") -> ApiError:
    return ApiError(401, "UNAUTHENTICATED", message)


def forbidden(message: str = "Your role cannot perform this action") -> ApiError:
    return ApiError(403, "FORBIDDEN", message)


def not_found(message: str = "Resource not found") -> ApiError:
    return ApiError(404, "NOT_FOUND", message)


def conflict(message: str = "Resource conflict") -> ApiError:
    return ApiError(409, "CONFLICT", message)


def payload_too_large(message: str) -> ApiError:
    return ApiError(413, "PAYLOAD_TOO_LARGE", message)


def unavailable(message: str, code: str = "UPSTREAM_UNAVAILABLE") -> ApiError:
    return ApiError(503, code, message)
