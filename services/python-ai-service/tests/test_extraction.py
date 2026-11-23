from app.services.extraction import analyse_resume_text, extract_pdf_text
from tests.conftest import make_pdf


RESUME_TEXT = (
    "Asha Seeker\nExperience\n5 years building Java Spring Boot services.\n"
    "• Built REST APIs with SQL and PostgreSQL.\nEducation\nBachelor of Technology\n"
    "Skills\nJava, Spring Boot, SQL, Hibernate, Docker, Git"
)


def test_extracts_text_skills_and_experience():
    facts = analyse_resume_text(RESUME_TEXT)
    assert "Java" in facts.skills
    assert "Spring Boot" in facts.skills
    assert "PostgreSQL" in facts.skills
    assert facts.years_experience == 5
    assert facts.has_degree is True
    assert facts.has_bullets is True
    assert "experience" in facts.section_headings


def test_java_does_not_match_javascript():
    facts = analyse_resume_text("Skills: JavaScript and TypeScript")
    assert "Java" not in facts.skills
    assert "JavaScript" not in facts.skills
    assert "TypeScript" in facts.skills


def test_extracts_text_from_a_pdf():
    text = extract_pdf_text(make_pdf(RESUME_TEXT), 120_000)
    assert "Java" in text
    assert "5 years" in text


def test_rejects_non_pdf_bytes():
    from app.core.errors import ApiError

    try:
        extract_pdf_text(b"not a pdf", 120_000)
    except ApiError as error:
        assert error.status == 400
        assert error.code == "VALIDATION_ERROR"
    else:
        raise AssertionError("non-PDF data was accepted")


def test_rejects_encrypted_pdf():
    from app.core.errors import ApiError

    try:
        extract_pdf_text(make_pdf(RESUME_TEXT, encrypted=True), 120_000)
    except ApiError as error:
        assert "Password-protected" in error.message
    else:
        raise AssertionError("encrypted PDF was accepted")


def test_rejects_pdf_without_selectable_text():
    from app.core.errors import ApiError

    try:
        extract_pdf_text(make_pdf(""), 120_000)
    except ApiError as error:
        assert "no selectable text" in error.message
    else:
        raise AssertionError("image-only PDF was accepted")


def test_truncates_very_long_text():
    text = extract_pdf_text(make_pdf("Java " * 1000), 120)
    assert len(text) == 120
