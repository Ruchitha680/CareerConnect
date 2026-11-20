from __future__ import annotations

import os
import re
import secrets
from pathlib import Path

from app.core.errors import not_found
from app.core.settings import Settings

KEY_PATTERN = re.compile(r"^resumes/([0-9a-fA-F-]{36})/([0-9a-f]{32})\.pdf$")


def safe_file_name(value: str | None) -> str:
    name = Path(value or "resume.pdf").name
    name = re.sub(r"[\x00-\x1f\x7f]", "", name).strip()
    return name[:200] or "resume.pdf"


class LocalPdfStore:
    def __init__(self, settings: Settings) -> None:
        self._root = settings.upload_dir.resolve()

    def save(self, user_id: str, data: bytes) -> str:
        key = f"resumes/{user_id}/{secrets.token_hex(16)}.pdf"
        path = self._path(key)
        path.parent.mkdir(parents=True, exist_ok=True)
        descriptor = os.open(path, os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o600)
        with os.fdopen(descriptor, "wb") as handle:
            handle.write(data)
        return key

    def read(self, user_id: str, key: str) -> bytes:
        path = self._path(key)
        if not KEY_PATTERN.fullmatch(key) or KEY_PATTERN.fullmatch(key).group(1) != user_id:
            raise not_found("Resume file not found")
        try:
            return path.read_bytes()
        except FileNotFoundError as error:
            raise not_found("Resume file not found") from error
        except OSError as error:
            raise RuntimeError("Resume storage is unavailable") from error

    def delete(self, key: str) -> None:
        if not KEY_PATTERN.fullmatch(key):
            return
        try:
            self._path(key).unlink(missing_ok=True)
        except OSError:
            return

    def _path(self, key: str) -> Path:
        candidate = (self._root / key).resolve()
        if self._root not in candidate.parents:
            raise not_found("Resume file not found")
        return candidate
