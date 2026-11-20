from __future__ import annotations

from copy import deepcopy
from dataclasses import replace
from io import BytesIO
from typing import Any, Iterator
from uuid import uuid4

import pytest
from fastapi.testclient import TestClient
from pypdf import PdfReader, PdfWriter
from pypdf.generic import DecodedStreamObject, DictionaryObject, NameObject

from app.core.errors import unauthenticated, unavailable
from app.core.security import Identity
from app.core.settings import Settings
from app.main import create_app
from app.repositories.history import public_document
from app.services.provider import OfflineProvider

SEEKER_ID = "10000000-0000-4000-8000-000000000001"
OTHER_SEEKER_ID = "10000000-0000-4000-8000-000000000002"
JOB_ID = "30000000-0000-4000-8000-000000000001"


def make_pdf(text: str, encrypted: bool = False) -> bytes:
    writer = PdfWriter()
    page = writer.add_blank_page(width=612, height=792)
    content = DecodedStreamObject()
    content.set_data(
        f"BT /F1 12 Tf 72 700 Td ({text}) Tj ET".encode("latin-1", errors="replace")
    )
    page[NameObject("/Contents")] = writer._add_object(content)
    font = DictionaryObject(
        {
            NameObject("/Type"): NameObject("/Font"),
            NameObject("/Subtype"): NameObject("/Type1"),
            NameObject("/BaseFont"): NameObject("/Helvetica"),
        }
    )
    fonts = DictionaryObject({NameObject("/F1"): writer._add_object(font)})
    page[NameObject("/Resources")] = DictionaryObject({NameObject("/Font"): fonts})
    output = BytesIO()
    writer.write(output)
    if not encrypted:
        return output.getvalue()

    protected = PdfWriter(clone_from=PdfReader(BytesIO(output.getvalue())))
    protected.encrypt("secret")
    encrypted_output = BytesIO()
    protected.write(encrypted_output)
    return encrypted_output.getvalue()


class FakeVerifier:
    def verify(self, token: str) -> Identity:
        identities = {
            "seeker-token": Identity(SEEKER_ID, ("JOB_SEEKER",), "seeker@careerconnect.local"),
            "other-token": Identity(OTHER_SEEKER_ID, ("JOB_SEEKER",), "other@careerconnect.local"),
            "recruiter-token": Identity(SEEKER_ID, ("RECRUITER",), "recruiter@careerconnect.local"),
        }
        if token == "verifier-down-token":
            raise unavailable("The identity service is unavailable", "AUTH_UNAVAILABLE")
        identity = identities.get(token)
        if identity is None:
            raise unauthenticated("Access token is invalid")
        return identity


class InMemoryHistory:
    def __init__(self) -> None:
        self.analyses: list[dict[str, Any]] = []
        self.sessions: list[dict[str, Any]] = []

    async def create_analysis(self, document: dict[str, Any]) -> dict[str, Any]:
        stored = deepcopy(document)
        stored["_id"] = uuid4().hex
        self.analyses.append(stored)
        return public_document(stored)

    async def list_analyses(self, user_id: str) -> list[dict[str, Any]]:
        items = [item for item in self.analyses if item["userId"] == user_id]
        items.sort(key=lambda item: item["createdAt"], reverse=True)
        return [public_document(item) for item in items]

    async def get_analysis(self, user_id: str, analysis_id: str) -> dict[str, Any] | None:
        item = next(
            (
                document
                for document in self.analyses
                if document["userId"] == user_id and document["_id"] == analysis_id
            ),
            None,
        )
        return public_document(item) if item else None

    async def create_session(self, document: dict[str, Any]) -> dict[str, Any]:
        stored = deepcopy(document)
        stored["_id"] = uuid4().hex
        self.sessions.append(stored)
        return public_document(stored)

    async def list_sessions(self, user_id: str) -> list[dict[str, Any]]:
        items = [item for item in self.sessions if item["userId"] == user_id]
        items.sort(key=lambda item: item["createdAt"], reverse=True)
        return [public_document(item) for item in items]

    async def get_session(self, user_id: str, session_id: str) -> dict[str, Any] | None:
        item = next(
            (
                document
                for document in self.sessions
                if document["userId"] == user_id and document["_id"] == session_id
            ),
            None,
        )
        return public_document(item) if item else None

    async def add_answer(
        self, user_id: str, session_id: str, question_id: str, answer: dict[str, Any]
    ) -> dict[str, Any] | None:
        session = await self.get_session(user_id, session_id)
        if session is None or session["status"] != "IN_PROGRESS":
            return None
        if any(item["questionId"] == question_id for item in session["answers"]):
            return None
        stored = next(item for item in self.sessions if item["_id"] == session_id)
        stored["answers"].append(deepcopy(answer))
        return public_document(stored)

    async def update_session(
        self, user_id: str, session_id: str, changes: dict[str, Any]
    ) -> dict[str, Any] | None:
        stored = next(
            (
                item
                for item in self.sessions
                if item["userId"] == user_id and item["_id"] == session_id
            ),
            None,
        )
        if stored is None:
            return None
        stored.update(deepcopy(changes))
        return public_document(stored)


@pytest.fixture
def settings(tmp_path) -> Settings:
    base = Settings.from_env()
    return replace(
        base,
        upload_dir=tmp_path / "uploads",
        rate_limit_max=1000,
        mongodb_uri="mongodb://localhost:27018",
    )


@pytest.fixture
def history() -> InMemoryHistory:
    return InMemoryHistory()


@pytest.fixture
def client(settings: Settings, history: InMemoryHistory) -> Iterator[TestClient]:
    app = create_app(settings, FakeVerifier(), history, OfflineProvider())
    with TestClient(app) as test_client:
        yield test_client


def auth(token: str = "seeker-token") -> dict[str, str]:
    return {"Authorization": f"Bearer {token}"}


def upload(client: TestClient, data: bytes, **fields: str):
    return client.post(
        "/api/resumes/analyse",
        headers=auth(),
        files={"file": ("resume.pdf", data, "application/pdf")},
        data=fields,
    )
