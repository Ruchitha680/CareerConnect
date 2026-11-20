from __future__ import annotations

import re
from dataclasses import dataclass
from io import BytesIO

from pypdf import PdfReader

from app.core.errors import bad_request
from app.ml.rubric import DEGREE_PATTERNS, SECTION_PATTERNS
from app.ml.taxonomy import TEXTS


@dataclass(frozen=True)
class ResumeFacts:
    text: str
    skills: tuple[str, ...]
    years_experience: int | None
    experience_summary: str
    has_degree: bool
    section_headings: tuple[str, ...]
    has_bullets: bool


def normalize_text(value: str) -> str:
    return re.sub(r"[ \t]+", " ", value).strip()


def find_skills(text: str) -> tuple[str, ...]:
    lowered = text.lower()
    found: list[str] = []
    for canonical, aliases in TEXTS:
        for alias in aliases:
            pattern = r"(?<!\w)" + re.escape(alias.lower()) + r"(?!\w)"
            if re.search(pattern, lowered):
                found.append(canonical)
                break
    return tuple(found)


def extract_pdf_text(data: bytes, max_chars: int) -> str:
    if not data:
        raise bad_request("The uploaded file is empty")
    if not data.startswith(b"%PDF-"):
        raise bad_request("Only text-based PDF resumes are accepted")

    try:
        reader = PdfReader(BytesIO(data))
    except Exception as error:
        raise bad_request("The PDF could not be read") from error

    if reader.is_encrypted:
        try:
            unlocked = reader.decrypt("")
        except Exception:
            unlocked = 0
        if not unlocked:
            raise bad_request("Password-protected PDFs are not supported")

    pages: list[str] = []
    total = 0
    for page in reader.pages:
        try:
            page_text = normalize_text(page.extract_text() or "")
        except Exception as error:
            raise bad_request("The PDF text could not be extracted") from error
        if page_text:
            pages.append(page_text)
            total += len(page_text)
            if total >= max_chars:
                break

    text = "\n".join(pages).strip()
    if not text:
        raise bad_request("This PDF has no selectable text; upload a text-based resume")
    return text[:max_chars]


def analyse_resume_text(text: str) -> ResumeFacts:
    lowered = text.lower()
    years: list[int] = []
    for match in re.finditer(r"(\d{1,2})\+?\s*(?:years?|yrs?)", lowered):
        value = int(match.group(1))
        if 0 < value <= 50:
            years.append(value)
    experience_years = max(years) if years else None

    if experience_years is None:
        summary = "Experience duration not specified."
    elif experience_years == 1:
        summary = "1 year of experience stated."
    else:
        summary = f"{experience_years} years of experience stated."

    headings = tuple(name for name in SECTION_PATTERNS if name in lowered)
    return ResumeFacts(
        text=text,
        skills=find_skills(text),
        years_experience=experience_years,
        experience_summary=summary,
        has_degree=any(re.search(r"(?<!\w)" + pattern + r"\w*", lowered) for pattern in DEGREE_PATTERNS),
        section_headings=headings,
        has_bullets=bool(re.search(r"(?m)^\s*[-*\u2022]\s+", text) or "\u2022" in text),
    )
