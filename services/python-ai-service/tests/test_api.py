from app.main import create_app
from app.services.provider import OfflineProvider
from fastapi.testclient import TestClient
from tests.conftest import FakeVerifier, auth, make_pdf, upload

RESUME = "Java Spring Boot SQL REST APIs Education Bachelor Skills Java Hibernate Docker"


def test_health_is_public_and_has_request_id(client: TestClient):
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json()["status"] == "ok"
    assert response.headers["X-Request-Id"]


def test_analysis_requires_a_bearer_token(client: TestClient):
    response = client.post("/api/resumes/analyse")
    assert response.status_code == 401
    assert response.json()["error"]["code"] == "UNAUTHENTICATED"


def test_recruiter_cannot_use_ai_tools(client: TestClient):
    response = client.post("/api/resumes/analyse", headers=auth("recruiter-token"))
    assert response.status_code == 403
    assert response.json()["error"]["code"] == "FORBIDDEN"


def test_verifier_failure_returns_503(client: TestClient):
    response = client.get("/api/resumes", headers=auth("verifier-down-token"))
    assert response.status_code == 503
    assert response.json()["error"]["code"] == "AUTH_UNAVAILABLE"


def test_analyse_stores_history_and_serves_the_pdf(client: TestClient):
    response = upload(
        client,
        make_pdf(RESUME),
        targetDescription="We need Java, Spring Boot, PostgreSQL and Kubernetes.",
    )
    assert response.status_code == 200, response.text
    analysis = response.json()
    assert 0 <= analysis["score"] <= 100
    assert "Java" in analysis["extractedSkills"]
    assert "PostgreSQL" in analysis["missingSkills"]
    assert analysis["provider"] == "offline"
    assert analysis["targetJobId"] is None

    listed = client.get("/api/resumes", headers=auth())
    assert listed.status_code == 200
    assert [item["id"] for item in listed.json()] == [analysis["id"]]

    detail = client.get(f"/api/resumes/{analysis['id']}", headers=auth())
    assert detail.status_code == 200
    assert detail.json()["fileName"] == "resume.pdf"

    pdf = client.get(f"/api/resumes/{analysis['id']}/file", headers=auth())
    assert pdf.status_code == 200
    assert pdf.headers["content-type"] == "application/pdf"
    assert pdf.content.startswith(b"%PDF-")
    assert 'inline; filename="resume.pdf"' in pdf.headers["content-disposition"]


def test_history_is_private_to_the_owner(client: TestClient):
    analysis = upload(client, make_pdf(RESUME)).json()
    for path in (
        f"/api/resumes/{analysis['id']}",
        f"/api/resumes/{analysis['id']}/file",
    ):
        response = client.get(path, headers=auth("other-token"))
        assert response.status_code == 404
    assert client.get("/api/resumes", headers=auth("other-token")).json() == []


def test_unknown_history_id_returns_404(client: TestClient):
    response = client.get("/api/resumes/does-not-exist", headers=auth())
    assert response.status_code == 404


def test_upload_validation_edge_cases(client: TestClient):
    cases = [
        ({"files": {"file": ("resume.txt", b"%PDF-1.4 fake", "text/plain")}}, 400),
        ({"files": {"file": ("resume.pdf", b"not a pdf", "application/pdf")}}, 400),
        ({"files": {"file": ("resume.pdf", make_pdf(RESUME, encrypted=True), "application/pdf")}}, 400),
        ({"files": {"file": ("resume.pdf", make_pdf(""), "application/pdf")}}, 400),
    ]
    for kwargs, expected_status in cases:
        response = client.post("/api/resumes/analyse", headers=auth(), **kwargs)
        assert response.status_code == expected_status, response.text

    invalid_uuid = upload(client, make_pdf(RESUME), targetJobId="not-a-uuid")
    assert invalid_uuid.status_code == 400

    long_description = upload(client, make_pdf(RESUME), targetDescription="x" * 5001)
    assert long_description.status_code == 400


def test_oversized_upload_is_rejected():
    settings = FakeSettings.with_small_limit()
    from tests.conftest import InMemoryHistory

    app = create_app(settings, FakeVerifier(), InMemoryHistory(), OfflineProvider())
    with TestClient(app) as client:
        response = client.post(
            "/api/resumes/analyse",
            headers=auth(),
            files={"file": ("resume.pdf", b"%PDF-" + b"0" * 2000, "application/pdf")},
        )
    assert response.status_code == 413
    assert response.json()["error"]["code"] == "PAYLOAD_TOO_LARGE"


class FakeSettings:
    @staticmethod
    def with_small_limit():
        from dataclasses import replace
        from pathlib import Path

        from app.core.settings import Settings

        base = Settings.from_env()
        return replace(base, upload_dir=Path("./uploads"), max_upload_bytes=100, rate_limit_max=1000)


def test_question_generation_answer_flow_and_edge_cases(client: TestClient):
    created = client.post(
        "/api/interviews/questions",
        headers=auth(),
        json={"category": "JAVA", "level": "INTERMEDIATE", "count": 2},
    )
    assert created.status_code == 200, created.text
    session = created.json()
    assert session["status"] == "IN_PROGRESS"
    assert len(session["questions"]) == 2

    invalid = client.post(
        "/api/interviews/questions",
        headers=auth(),
        json={"category": "UNKNOWN", "level": "BASIC"},
    )
    assert invalid.status_code == 400

    short = client.post(
        f"/api/interviews/{session['id']}/answers",
        headers=auth(),
        json={"questionId": "q1", "answer": "too short"},
    )
    assert short.status_code == 422

    first = client.post(
        f"/api/interviews/{session['id']}/answers",
        headers=auth(),
        json={
            "questionId": "q1",
            "answer": "An interface is a contract and an abstract class can share state and code.",
        },
    )
    assert first.status_code == 200, first.text
    assert first.json()["answers"][0]["score"] >= 0
    assert first.json()["status"] == "IN_PROGRESS"

    duplicate = client.post(
        f"/api/interviews/{session['id']}/answers",
        headers=auth(),
        json={"questionId": "q1", "answer": "Another fairly long answer about interfaces."},
    )
    assert duplicate.status_code == 409

    unknown_question = client.post(
        f"/api/interviews/{session['id']}/answers",
        headers=auth(),
        json={"questionId": "q99", "answer": "Another fairly long answer about interfaces."},
    )
    assert unknown_question.status_code == 404

    second = client.post(
        f"/api/interviews/{session['id']}/answers",
        headers=auth(),
        json={
            "questionId": "q2",
            "answer": "Immutable objects are safe because their state never changes after creation.",
        },
    )
    assert second.status_code == 200
    assert second.json()["status"] == "COMPLETED"
    assert second.json()["averageScore"] is not None

    closed = client.post(
        f"/api/interviews/{session['id']}/answers",
        headers=auth(),
        json={"questionId": "q2", "answer": "One more long answer after the session closed."},
    )
    assert closed.status_code == 409


def test_interview_history_is_private(client: TestClient):
    session = client.post(
        "/api/interviews/questions",
        headers=auth(),
        json={"category": "SQL", "level": "BASIC", "count": 1},
    ).json()
    assert client.get("/api/interviews", headers=auth("other-token")).json() == []
    assert client.get(f"/api/interviews/{session['id']}", headers=auth("other-token")).status_code == 404
    assert client.post(
        f"/api/interviews/{session['id']}/answers",
        headers=auth("other-token"),
        json={"questionId": "q1", "answer": "A long answer from another user should be rejected."},
    ).status_code == 404


def test_request_id_is_forwarded_from_caller(client: TestClient):
    response = client.get("/health", headers={"X-Request-Id": "trace-123"})
    assert response.headers["X-Request-Id"] == "trace-123"
