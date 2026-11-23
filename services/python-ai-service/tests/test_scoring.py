from app.services.extraction import analyse_resume_text
from app.services.scoring import score_resume, target_skills_from_description

RESUME_TEXT = (
    "Asha Seeker\nExperience\n5 years building Java Spring Boot services.\n"
    "• Built REST APIs with SQL and PostgreSQL.\nEducation\nBachelor of Technology\n"
    "Skills\nJava, Spring Boot, SQL, Hibernate, Docker, Git"
)


def test_score_is_deterministic_and_explained():
    facts = analyse_resume_text(RESUME_TEXT)
    first = score_resume(facts, ())
    second = score_resume(facts, ())
    assert first == second
    assert 0 <= first.score <= 100
    assert [part.section for part in first.breakdown] == [
        "Skills",
        "Experience",
        "Education",
        "Format",
    ]
    assert sum(part.maximum for part in first.breakdown) == 100
    assert sum(part.score for part in first.breakdown) == first.score
    assert all(part.reason for part in first.breakdown)


def test_target_description_finds_missing_skills():
    facts = analyse_resume_text(RESUME_TEXT)
    targets = target_skills_from_description(
        "We need Java, Spring Boot, Hibernate, PostgreSQL, Kubernetes and React."
    )
    result = score_resume(facts, targets)
    assert "Java" not in result.missing_skills
    assert "Kubernetes" in result.missing_skills
    assert "React" in result.missing_skills
    assert any("Kubernetes" in suggestion for suggestion in result.suggestions)
    assert len(result.suggestions) <= 5


def test_empty_target_description_has_no_missing_skills():
    facts = analyse_resume_text(RESUME_TEXT)
    result = score_resume(facts, target_skills_from_description("   "))
    assert result.missing_skills == ()


def test_resume_without_details_gets_a_low_score():
    facts = analyse_resume_text("Just a name")
    result = score_resume(facts, ())
    assert result.score < 40
    assert any("dates" in suggestion for suggestion in result.suggestions)
