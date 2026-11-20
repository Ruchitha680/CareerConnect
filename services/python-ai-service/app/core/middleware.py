from __future__ import annotations

import logging
import time
import uuid
from collections import defaultdict, deque
from typing import Any

from fastapi import Request
from starlette.middleware.base import BaseHTTPMiddleware
from starlette.responses import JSONResponse, Response

from app.core.errors import ApiError
from app.core.settings import Settings

logger = logging.getLogger("careerconnect.ai")


class RequestContextMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next: Any) -> Response:
        supplied = request.headers.get("X-Request-Id", "").strip()
        request_id = supplied[:128] if supplied and supplied.isprintable() else str(uuid.uuid4())
        request.state.request_id = request_id
        started = time.perf_counter()
        response = await call_next(request)
        response.headers["X-Request-Id"] = request_id
        logger.info(
            "%s %s %s %dms requestId=%s",
            request.method,
            request.url.path,
            response.status_code,
            round((time.perf_counter() - started) * 1000),
            request_id,
        )
        return response


class RateLimitMiddleware(BaseHTTPMiddleware):
    def __init__(self, app: Any, settings: Settings) -> None:
        super().__init__(app)
        self._max = settings.rate_limit_max
        self._window_ms = settings.rate_limit_window_ms
        self._hits: dict[str, deque[float]] = defaultdict(deque)

    async def dispatch(self, request: Request, call_next: Any) -> Response:
        if request.url.path == "/health":
            return await call_next(request)

        host = request.client.host if request.client else "unknown"
        now_ms = time.time() * 1000
        hits = self._hits[host]
        while hits and now_ms - hits[0] >= self._window_ms:
            hits.popleft()
        if len(hits) >= self._max:
            return JSONResponse(
                status_code=429,
                content={
                    "error": {
                        "code": "RATE_LIMITED",
                        "message": "Too many AI requests; try again shortly",
                        "requestId": getattr(request.state, "request_id", None),
                    }
                },
                headers={"Retry-After": str(max(1, self._window_ms // 1000))},
            )
        hits.append(now_ms)
        return await call_next(request)


def error_response(request: Request, error: ApiError) -> JSONResponse:
    content: dict[str, Any] = {
        "code": error.code,
        "message": error.message,
        "requestId": getattr(request.state, "request_id", None),
    }
    if error.details is not None:
        content["details"] = error.details
    return JSONResponse(
        status_code=error.status,
        content={"error": content},
    )
