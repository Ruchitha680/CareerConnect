from __future__ import annotations

import re

from app.ml.rubric import STOP_WORDS


def _tokens(text: str) -> set[str]:
    return {
        token
        for token in re.findall(r"[a-z0-9+#.]+", text.lower())
        if token not in STOP_WORDS and len(token) > 1
    }


def evaluate_answer(answer: str, sample_answer: str) -> tuple[int, str, tuple[str, ...]]:
    expected = _tokens(sample_answer)
    actual = _tokens(answer)
    matched = tuple(sorted(expected & actual))
    missing = tuple(sorted(expected - actual))
    coverage = len(matched) / len(expected) if expected else 0.7

    trimmed = answer.strip()
    length_factor = min(len(trimmed) / 120, 1)
    has_detail = any(
        marker in trimmed.lower()
        for marker in ("because", "for example", "for instance", "so that", "when ")
    )
    score = round(10 * (0.7 * coverage + 0.2 * length_factor + 0.1 * (1 if has_detail else 0)))
    score = max(0, min(10, score))

    if coverage >= 0.7:
        feedback = "Good answer; it covers the main points."
        if missing:
            feedback += f" You could also mention {', '.join(missing[:2])}."
    elif coverage >= 0.4:
        feedback = "Partly correct. Add more detail about " + ", ".join(missing[:3]) + "."
    else:
        feedback = "Review the sample answer and include the key ideas: " + ", ".join(
            missing[:4] or sorted(expected)[:4]
        )

    return score, feedback, missing
