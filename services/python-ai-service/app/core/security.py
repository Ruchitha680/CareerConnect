from __future__ import annotations

from dataclasses import dataclass
from typing import Protocol

import jwt

from app.core.errors import forbidden, unauthenticated, unavailable
from app.core.settings import Settings


@dataclass(frozen=True)
class Identity:
    user_id: str
    roles: tuple[str, ...]
    email: str


class TokenVerifier(Protocol):
    def verify(self, token: str) -> Identity: ...


class JwksTokenVerifier:
    def __init__(self, settings: Settings) -> None:
        self._settings = settings
        self._client = jwt.PyJWKClient(
            settings.jwks_url,
            cache_keys=True,
            cache_jwk_set=True,
            lifespan=300,
            timeout=5,
        )

    def verify(self, token: str) -> Identity:
        try:
            signing_key = self._client.get_signing_key_from_jwt(token)
        except jwt.PyJWKClientError as error:
            if "unable to find a signing key" in str(error).lower():
                raise unauthenticated("Access token has an unknown key") from error
            raise unavailable("The identity service is unavailable", "AUTH_UNAVAILABLE") from error
        except jwt.PyJWTError as error:
            raise unauthenticated("Access token is invalid") from error

        try:
            claims = jwt.decode(
                token,
                signing_key.key,
                algorithms=["RS256"],
                audience=self._settings.jwt_audience,
                issuer=self._settings.jwt_issuer,
                options={"require": ["exp", "iat", "sub"]},
            )
        except jwt.ExpiredSignatureError as error:
            raise unauthenticated("Access token has expired") from error
        except jwt.InvalidTokenError as error:
            raise unauthenticated("Access token is invalid") from error

        subject = claims.get("sub")
        if not isinstance(subject, str) or not subject.strip():
            raise unauthenticated("Access token has no subject")

        raw_roles = claims.get("roles", [])
        roles = tuple(role for role in raw_roles if isinstance(role, str)) if isinstance(raw_roles, list) else ()
        email = claims.get("email")
        return Identity(
            user_id=subject,
            roles=roles,
            email=email if isinstance(email, str) else "",
        )


def require_seeker(identity: Identity) -> Identity:
    if "JOB_SEEKER" not in identity.roles:
        raise forbidden("Resume and interview tools are for job seekers")
    return identity
