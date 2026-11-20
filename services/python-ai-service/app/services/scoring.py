from __future__ import annotations

from dataclasses import dataclass

from app.ml.taxonomy import TEXTS
from app.services.extraction import ResumeFacts, find_skills


@dataclass(frozen=True)
class ScorePart:
    section: str
    score: int
    maximum: int
    reason: str


@dataclass(frozen=True)
class ScoreResult:
    score: int
    breakdown: tuple[ScorePart, ...]
    missing_skills: tuple[str, ...]
    suggestions: tuple[str, ...]


def score_resume(facts: ResumeFacts, target_skills: tuple[str, ...]) -> ScoreResult:
    matched = tuple(skill for skill in target_skills if skill in facts.skills)
    missing = tuple(skill for skill in target_skills if skill not in facts.skills)

    if target_skills:
        skills_score = round(40 * len(matched) / len(target_skills))
        skills_reason = f"{len(matched)} of {len(target_skills)} target skills found."
    else:
        skills_score = round(40 * min(len(facts.skills) / 6, 1))
        skills_reason = f"{len(facts.skills)} recognised skills found."

    years = facts.years_experience
    if years is None:
        experience_score = 8
        experience_reason = "No experience duration was found. Add dates to each role."
    elif years >= 5:
        experience_score = 30
        experience_reason = f"{years} years of experience is strong for a mid-level role."
    elif years >= 3:
        experience_score = 24
        experience_reason = f"{years} years of relevant experience was found."
    elif years >= 1:
        experience_score = 16
        experience_reason = f"{years} year of experience was found."
    else:
        experience_score = 8
        experience_reason = "Only a short experience duration was found."

    if facts.has_degree:
        education_score = 15
        education_reason = "A degree or qualification was found."
    elif "education" in facts.section_headings:
        education_score = 8
        education_reason = "An education section exists but no degree was recognised."
    else:
        education_score = 0
        education_reason = "No education section or degree was found."

    heading_score = min(len(facts.section_headings) * 3, 12)
    bullet_score = 3 if facts.has_bullets else 0
    format_score = heading_score + bullet_score
    format_reason = (
        f"{len(facts.section_headings)} clear section headings"
        f" and {'bullet points' if facts.has_bullets else 'no bullet points'}."
    )

    breakdown = (
        ScorePart("Skills", skills_score, 40, skills_reason),
        ScorePart("Experience", experience_score, 30, experience_reason),
        ScorePart("Education", education_score, 15, education_reason),
        ScorePart("Format", format_score, 15, format_reason),
    )
    total = sum(part.score for part in breakdown)

    suggestions: list[str] = []
    for skill in missing[:3]:
        suggestions.append(f"Add {skill} to the skills section if you have used it.")
    if years is None:
        suggestions.append("Add start and end dates to each role so experience can be scored.")
    if not facts.has_degree:
        suggestions.append("Include your education or highest qualification.")
    if not facts.has_bullets:
        suggestions.append("Use bullet points with measurable results in the experience section.")
    if not target_skills and len(facts.skills) < 6:
        examples = [canonical for canonical, _ in TEXTS if canonical not in facts.skills][:3]
        if examples:
            suggestions.append(f"Consider adding relevant skills such as {', '.join(examples)}.")

    return ScoreResult(
        score=max(0, min(100, total)),
        breakdown=breakdown,
        missing_skills=missing,
        suggestions=tuple(suggestions[:5]),
    )


def target_skills_from_description(description: str | None) -> tuple[str, ...]:
    if not description or not description.strip():
        return ()
    return find_skills(description)
