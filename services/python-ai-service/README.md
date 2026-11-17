# Python AI Service (FastAPI)

Resume intelligence and interview preparation, isolated in Python because the required
ML libraries live there.

**Phase:** 9

## Responsibilities

- PDF text extraction (pypdf / pdfplumber)
- Skill and experience extraction with a curated taxonomy
- Resume score with an explainable rubric (per-section points and reasons)
- Missing-skill suggestions against a target job description
- Interview question generation and answer evaluation
- History stored in MongoDB (resume analyses, interview sessions)
- Provider abstraction: offline deterministic engine by default, real LLM via env keys

## Stack

Python 3.12+ (3.14 supported where wheels exist), FastAPI, Uvicorn, Pydantic v2,
pandas, numpy, scikit-learn, pymongo, PyJWT (JWKS validation), pytest + httpx.

## Port

`8000` — interactive docs at `/docs`

## Layout

```
app/
  main.py        FastAPI app + router registration
  core/          settings, JWT validation, logging
  api/           route modules (resumes, interviews, health)
  schemas/       Pydantic request/response models
  services/      extraction, scoring, matching, generation, evaluation
  repositories/  MongoDB access
  ml/            vectorizer, keyword taxonomy, rubric definitions
  data/          skill taxonomy and question templates
```

## Auth

Validates the same RS256 access tokens as Java through the Node API JWKS endpoint.
Requires the `JOB_SEEKER` role for resume/interview endpoints.

## Determinism for tests

The offline engine is rule-based and produces the same output for the same input, so
unit tests never depend on a paid AI provider.
