# Python AI Service (FastAPI)

Resume intelligence and interview preparation, isolated in Python because the required
text-processing libraries live there.

**Phase:** 9 implemented (resume upload, scoring, interview practice, private history).

## Responsibilities

- PDF text extraction with `pypdf`
- Skill and experience extraction with a curated taxonomy
- Resume score with an explainable rubric (per-section points and reasons)
- Missing-skill suggestions against a target job description
- Interview question generation and answer evaluation
- History stored in MongoDB (`resume_analyses`, `interview_sessions`)
- Deterministic offline provider only; no external AI provider is contacted

## Stack

Python 3.12+, FastAPI, Uvicorn, Pydantic v2, pypdf, pymongo, PyJWT cryptography,
python-multipart, pytest and httpx.

## Port

`8000` - interactive docs at `/docs`

## Run and test

```bash
python3 -m venv .venv
.venv/bin/pip install -r requirements.txt
.venv/bin/python -m pytest
.venv/bin/uvicorn app.main:app --reload --port 8000
```

From the repository root, `npm run ai:test` and `npm run ai:run` do the same thing.

## Environment

| Variable               | Default                                       | Purpose                             |
| ---------------------- | --------------------------------------------- | ----------------------------------- |
| `JWT_ISSUER`           | `careerconnect-node-api`                      | Expected access-token issuer        |
| `JWT_AUDIENCE`         | `careerconnect-clients`                       | Expected access-token audience      |
| `JWKS_URL`             | `http://localhost:4000/.well-known/jwks.json` | Public keys used to verify JWTs     |
| `MONGODB_URI`          | `mongodb://localhost:27018`                   | MongoDB connection                  |
| `MONGODB_DB`           | `careerconnect_ai`                            | Database name                       |
| `UPLOAD_DIR`           | `./uploads`                                   | Local PDF storage directory         |
| `MAX_UPLOAD_BYTES`     | `10485760`                                    | Upload cap; keep in sync with Node  |
| `AI_PROVIDER`          | `offline`                                     | Only supported value in Phase 9     |
| `RATE_LIMIT_MAX`       | `100`                                         | Requests per window per client host |
| `RATE_LIMIT_WINDOW_MS` | `60000`                                       | Rate-limit window                   |

## Routes

- `GET /health`
- `POST /api/resumes/analyse`
- `GET /api/resumes`
- `GET /api/resumes/{analysis_id}`
- `GET /api/resumes/{analysis_id}/file`
- `POST /api/interviews/questions`
- `GET /api/interviews`
- `GET /api/interviews/{session_id}`
- `POST /api/interviews/{session_id}/answers`

All `/api` routes require a `JOB_SEEKER` bearer token. Errors use
`{ "error": { "code", "message", "requestId" } }`.

## Layout

```text
app/
  main.py          FastAPI app factory and route registration
  core/            settings, JWT/JWKS validation, middleware, errors
  api/             health, resumes and interviews routers
  schemas/         Pydantic request/response models
  services/        extraction, scoring, questions, evaluation, storage, provider
  repositories/    MongoDB history access
  ml/              skill taxonomy, question templates and rubric constants
tests/             pytest suites for services and HTTP routes
```

## Determinism for tests

The offline engine is rule-based and produces the same output for the same input, so unit tests
never depend on a paid provider or network call. Fake verifiers and an in-memory history
repository are injected through `create_app(...)`.
