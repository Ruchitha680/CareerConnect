from __future__ import annotations

DEGREE_PATTERNS: tuple[str, ...] = (
    "bachelor",
    "master",
    "b.tech",
    "m.tech",
    "b.sc",
    "m.sc",
    "phd",
    "doctorate",
    "degree",
)

SECTION_PATTERNS: tuple[str, ...] = (
    "experience",
    "education",
    "skills",
    "projects",
    "summary",
)

STOP_WORDS: frozenset[str] = frozenset(
    {
        "a",
        "an",
        "and",
        "are",
        "as",
        "at",
        "be",
        "by",
        "can",
        "do",
        "for",
        "from",
        "how",
        "in",
        "is",
        "it",
        "of",
        "on",
        "or",
        "that",
        "the",
        "their",
        "then",
        "there",
        "this",
        "to",
        "use",
        "used",
        "using",
        "was",
        "what",
        "when",
        "where",
        "which",
        "why",
        "with",
        "you",
        "your",
    }
)
