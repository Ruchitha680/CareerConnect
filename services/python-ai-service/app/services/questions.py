from __future__ import annotations

from dataclasses import dataclass

from app.core.errors import bad_request
from app.ml.taxonomy import CATEGORIES, LEVELS, QuestionTemplate


@dataclass(frozen=True)
class Question:
    id: str
    prompt: str
    sample_answer: str


def generate_questions(category: str, level: str, count: int) -> tuple[Question, ...]:
    if category not in CATEGORIES:
        raise bad_request("Unsupported interview category", {"category": sorted(CATEGORIES)})
    if level not in LEVELS:
        raise bad_request("Unsupported interview level", {"level": list(LEVELS)})

    templates: tuple[QuestionTemplate, ...] = CATEGORIES[category]
    ordered = [template for template in templates if template.level == level]
    ordered.extend(template for template in templates if template.level != level)

    return tuple(
        Question(id=f"q{index + 1}", prompt=template.prompt, sample_answer=template.sample_answer)
        for index, template in enumerate(ordered[:count])
    )
