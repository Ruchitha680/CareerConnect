from app.core.errors import ApiError
from app.services.evaluation import evaluate_answer
from app.services.questions import generate_questions


def test_questions_are_deterministic_and_limited():
    first = generate_questions("JAVA", "INTERMEDIATE", 3)
    second = generate_questions("JAVA", "INTERMEDIATE", 3)
    assert first == second
    assert [question.id for question in first] == ["q1", "q2", "q3"]
    assert len(generate_questions("JAVA", "INTERMEDIATE", 99)) == 4


def test_unknown_category_and_level_are_rejected():
    for category, level in (("UNKNOWN", "BASIC"), ("JAVA", "UNKNOWN")):
        try:
            generate_questions(category, level, 3)
        except ApiError as error:
            assert error.status == 400
        else:
            raise AssertionError("invalid interview input was accepted")


def test_answer_evaluation_is_deterministic():
    sample = "Use an interface for a contract and an abstract class for shared state and inheritance."
    strong = "An interface is a contract while an abstract class stores shared state and inheritance."
    weak = "I am not sure."
    first = evaluate_answer(strong, sample)
    assert first == evaluate_answer(strong, sample)
    assert first[0] > evaluate_answer(weak, sample)[0]
    assert 0 <= first[0] <= 10
    assert isinstance(first[2], tuple)
