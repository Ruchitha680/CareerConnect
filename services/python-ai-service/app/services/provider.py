from __future__ import annotations

from typing import Protocol

from app.core.errors import bad_request
from app.core.settings import Settings
from app.services.evaluation import evaluate_answer
from app.services.extraction import ResumeFacts
from app.services.questions import Question, generate_questions
from app.services.scoring import ScoreResult, score_resume, target_skills_from_description


class AIProvider(Protocol):
    def target_skills(self, description: str | None) -> tuple[str, ...]: ...

    def score(self, facts: ResumeFacts, target_skills: tuple[str, ...]) -> ScoreResult: ...

    def questions(self, category: str, level: str, count: int) -> tuple[Question, ...]: ...

    def evaluate(self, answer: str, sample_answer: str) -> tuple[int, str, tuple[str, ...]]: ...


class OfflineProvider:
    def target_skills(self, description: str | None) -> tuple[str, ...]:
        return target_skills_from_description(description)

    def score(self, facts: ResumeFacts, target_skills: tuple[str, ...]) -> ScoreResult:
        return score_resume(facts, target_skills)

    def questions(self, category: str, level: str, count: int) -> tuple[Question, ...]:
        return generate_questions(category, level, count)

    def evaluate(self, answer: str, sample_answer: str) -> tuple[int, str, tuple[str, ...]]:
        return evaluate_answer(answer, sample_answer)


def build_provider(settings: Settings) -> AIProvider:
    if settings.ai_provider != "offline":
        raise RuntimeError("Only the deterministic offline AI provider is available in phase 9")
    return OfflineProvider()
