from __future__ import annotations

from uuid import UUID

from pydantic import BaseModel, Field, field_validator

from app.core.errors import bad_request


class ScorePartModel(BaseModel):
    section: str
    score: int
    maximum: int
    reason: str


class ResumeAnalysisModel(BaseModel):
    id: str
    userId: str
    fileName: str
    objectKey: str
    targetJobId: str | None = None
    extractedSkills: list[str] = Field(default_factory=list)
    experienceSummary: str = ""
    score: int
    scoreBreakdown: list[ScorePartModel] = Field(default_factory=list)
    missingSkills: list[str] = Field(default_factory=list)
    suggestions: list[str] = Field(default_factory=list)
    provider: str
    createdAt: str


class QuestionModel(BaseModel):
    id: str
    prompt: str
    sampleAnswer: str


class GenerateQuestionsInput(BaseModel):
    category: str = Field(min_length=1, max_length=40)
    level: str = Field(min_length=1, max_length=40)
    targetJobId: str | None = None
    count: int = Field(default=5, ge=1, le=10)

    @field_validator("targetJobId")
    @classmethod
    def validate_target_job_id(cls, value: str | None) -> str | None:
        validate_optional_uuid(value, "targetJobId")
        return value


class AnswerInput(BaseModel):
    questionId: str = Field(min_length=1, max_length=100)
    answer: str = Field(min_length=20, max_length=4000)


class AnswerModel(BaseModel):
    questionId: str
    answer: str
    score: int
    feedback: str
    missingKeywords: list[str] = Field(default_factory=list)


class InterviewSessionModel(BaseModel):
    id: str
    userId: str
    category: str
    level: str
    targetJobId: str | None = None
    status: str
    questions: list[QuestionModel] = Field(default_factory=list)
    answers: list[AnswerModel] = Field(default_factory=list)
    averageScore: int | None = None
    createdAt: str
    updatedAt: str


def validate_optional_uuid(value: str | None, field_name: str) -> str | None:
    if value is None or value == "":
        return None
    try:
        UUID(value)
    except (ValueError, AttributeError, TypeError) as error:
        raise bad_request(f"{field_name} must be a UUID") from error
    return value
