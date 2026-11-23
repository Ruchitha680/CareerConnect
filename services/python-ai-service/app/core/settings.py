from __future__ import annotations

import os
from dataclasses import dataclass
from pathlib import Path


def _integer(name: str, default: int) -> int:
    raw = os.environ.get(name)
    if raw is None or raw.strip() == "":
        return default
    try:
        return int(raw)
    except ValueError as error:
        raise RuntimeError(f"{name} must be an integer") from error


@dataclass(frozen=True)
class Settings:
    jwt_issuer: str
    jwt_audience: str
    jwks_url: str
    mongodb_uri: str
    mongodb_db: str
    mongo_timeout_ms: int
    upload_dir: Path
    max_upload_bytes: int
    max_extracted_chars: int
    max_target_description_chars: int
    max_answer_chars: int
    min_answer_chars: int
    max_questions: int
    rate_limit_max: int
    rate_limit_window_ms: int
    ai_provider: str
    web_origin: str

    @classmethod
    def from_env(cls) -> Settings:
        return cls(
            jwt_issuer=os.environ.get("JWT_ISSUER", "careerconnect-node-api"),
            jwt_audience=os.environ.get("JWT_AUDIENCE", "careerconnect-clients"),
            jwks_url=os.environ.get(
                "JWKS_URL", "http://localhost:4000/.well-known/jwks.json"
            ),
            mongodb_uri=os.environ.get("MONGODB_URI", "mongodb://localhost:27018"),
            mongodb_db=os.environ.get("MONGODB_DB", "careerconnect_ai"),
            mongo_timeout_ms=_integer("MONGO_TIMEOUT_MS", 5000),
            upload_dir=Path(os.environ.get("UPLOAD_DIR", "./uploads")),
            max_upload_bytes=_integer("MAX_UPLOAD_BYTES", 10 * 1024 * 1024),
            max_extracted_chars=_integer("MAX_EXTRACTED_CHARS", 120_000),
            max_target_description_chars=_integer("MAX_TARGET_DESCRIPTION_CHARS", 5_000),
            max_answer_chars=_integer("MAX_ANSWER_CHARS", 4_000),
            min_answer_chars=_integer("MIN_ANSWER_CHARS", 20),
            max_questions=_integer("MAX_QUESTIONS", 10),
            rate_limit_max=_integer("RATE_LIMIT_MAX", 100),
            rate_limit_window_ms=_integer("RATE_LIMIT_WINDOW_MS", 60_000),
            ai_provider=os.environ.get("AI_PROVIDER", "offline"),
            web_origin=os.environ.get("WEB_ORIGIN", "http://localhost:5173"),
        )
