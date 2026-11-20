from __future__ import annotations

from fastapi import Depends, Request

from app.core.errors import unauthenticated
from app.core.security import Identity, require_seeker


def require_identity(request: Request) -> Identity:
    header = request.headers.get("Authorization", "")
    parts = header.split(" ", 1)
    if len(parts) != 2 or parts[0].lower() != "bearer" or not parts[1].strip():
        raise unauthenticated()
    return request.app.state.verifier.verify(parts[1].strip())


def require_seeker_identity(identity: Identity = Depends(require_identity)) -> Identity:
    return require_seeker(identity)
