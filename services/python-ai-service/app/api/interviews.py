from __future__ import annotations

from datetime import datetime, timezone

from fastapi import APIRouter, Depends, Request

from app.api.deps import require_seeker_identity
from app.core.errors import conflict, not_found
from app.core.security import Identity
from app.schemas.models import (
    AnswerInput,
    AnswerModel,
    GenerateQuestionsInput,
    InterviewSessionModel,
)

router = APIRouter(prefix="/api/interviews", tags=["interviews"])


def to_session_model(document: dict) -> InterviewSessionModel:
    return InterviewSessionModel(**document)


@router.post("/questions", response_model=InterviewSessionModel)
async def create_questions(
    body: GenerateQuestionsInput,
    request: Request,
    identity: Identity = Depends(require_seeker_identity),
) -> InterviewSessionModel:
    questions = request.app.state.provider.questions(body.category, body.level, body.count)
    now = datetime.now(timezone.utc)
    document = {
        "userId": identity.user_id,
        "category": body.category,
        "level": body.level,
        "targetJobId": body.targetJobId or None,
        "questions": [
            {
                "id": question.id,
                "prompt": question.prompt,
                "sampleAnswer": question.sample_answer,
            }
            for question in questions
        ],
        "answers": [],
        "status": "IN_PROGRESS",
        "averageScore": None,
        "createdAt": now,
        "updatedAt": now,
    }
    saved = await request.app.state.history.create_session(document)
    return to_session_model(saved)


@router.get("", response_model=list[InterviewSessionModel])
async def list_sessions(
    request: Request,
    identity: Identity = Depends(require_seeker_identity),
) -> list[InterviewSessionModel]:
    documents = await request.app.state.history.list_sessions(identity.user_id)
    return [to_session_model(document) for document in documents]


@router.get("/{session_id}", response_model=InterviewSessionModel)
async def get_session(
    session_id: str,
    request: Request,
    identity: Identity = Depends(require_seeker_identity),
) -> InterviewSessionModel:
    document = await request.app.state.history.get_session(identity.user_id, session_id)
    if document is None:
        raise not_found("Interview session not found")
    return to_session_model(document)


@router.post("/{session_id}/answers", response_model=InterviewSessionModel)
async def submit_answer(
    session_id: str,
    body: AnswerInput,
    request: Request,
    identity: Identity = Depends(require_seeker_identity),
) -> InterviewSessionModel:
    session = await request.app.state.history.get_session(identity.user_id, session_id)
    if session is None:
        raise not_found("Interview session not found")
    if session["status"] != "IN_PROGRESS":
        raise conflict("This interview session is already closed")

    question = next(
        (item for item in session["questions"] if item["id"] == body.questionId),
        None,
    )
    if question is None:
        raise not_found("Question not found in this session")
    if any(answer["questionId"] == body.questionId for answer in session["answers"]):
        raise conflict("This question has already been answered")

    score, feedback, missing = request.app.state.provider.evaluate(
        body.answer, question["sampleAnswer"]
    )
    answer = {
        "questionId": body.questionId,
        "answer": body.answer,
        "score": score,
        "feedback": feedback,
        "missingKeywords": list(missing),
    }
    updated = await request.app.state.history.add_answer(
        identity.user_id, session_id, body.questionId, answer
    )
    if updated is None:
        raise conflict("This question has already been answered or the session is closed")

    completed = len(updated["answers"]) == len(updated["questions"])
    changes = {
        "status": "COMPLETED" if completed else "IN_PROGRESS",
        "updatedAt": datetime.now(timezone.utc),
        "averageScore": (
            round(sum(item["score"] for item in updated["answers"]) / len(updated["answers"]))
            if completed and updated["answers"]
            else None
        ),
    }
    saved = await request.app.state.history.update_session(identity.user_id, session_id, changes)
    if saved is None:
        raise not_found("Interview session not found")
    return to_session_model(saved)
