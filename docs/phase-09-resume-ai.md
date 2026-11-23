# Phase 9 - Resume and AI

Phases 1-8 built the databases, Java job service, Node identity API, React web app and GraphQL
dashboard. Phase 9 adds the career tools that need text intelligence: resume PDF upload, skill
extraction, explainable scoring, improvement suggestions, interview question generation and answer
evaluation.

Nothing is mocked. The browser calls the Node API, the Node API forwards authenticated requests to
a Python FastAPI service, and that service writes private history to MongoDB. The AI engine is a
deterministic offline rule engine, so the same resume and answers always produce the same result.

## What changed, in order

### 1. Python AI service

`services/python-ai-service/` is a new FastAPI workspace with its own `requirements.txt` and pytest
suite. `app/main.py` creates the app through `create_app(...)`, which makes the verifier, history
repository and AI provider easy to replace in tests.

Routes:

- `GET /health`
- `POST /api/resumes/analyse`
- `GET /api/resumes`
- `GET /api/resumes/{analysis_id}`
- `GET /api/resumes/{analysis_id}/file`
- `POST /api/interviews/questions`
- `GET /api/interviews`
- `GET /api/interviews/{session_id}`
- `POST /api/interviews/{session_id}/answers`

The service verifies the same RS256 access tokens as Java by fetching Node's JWKS document. Only
`JOB_SEEKER` tokens can read or write AI history. Every request and response carries an
`X-Request-Id`, and errors use the same JSON shape as the Node REST API:

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Input validation failed",
    "requestId": "..."
  }
}
```

### 2. PDF extraction and storage

`app/services/extraction.py` validates the upload before reading it:

- content type must be `multipart/form-data` with a `file` part;
- file must be PDF, at most `MAX_UPLOAD_BYTES` (10 MB by default);
- bytes must start with `%PDF-`;
- password-protected PDFs are rejected;
- PDFs with no selectable text are rejected with a clear message;
- extracted text is capped by `MAX_EXTRACTED_CHARS` (120,000 by default).

`app/services/storage.py` saves accepted PDFs under
`resumes/<user_id>/<32-hex-id>.pdf` with mode `0600`. User input never becomes a file path, and a
failed database write removes the stored file. The original filename is sanitised before it is
returned to the browser.

### 3. Scoring, suggestions and questions

`app/ml/taxonomy.py` holds the offline skill taxonomy and question templates.
`app/services/scoring.py` builds target skills from an optional job ID/description and scores four
sections: Skills 40, Experience 30, Education 15 and Format 15. Each section returns a reason, so
the UI can explain the number instead of showing an unexplained score.

`app/services/questions.py` generates questions for `JAVA`, `SPRING_BOOT`, `SQL`, `PYTHON`, `REACT`
and `GENERAL` at `BASIC`, `INTERMEDIATE` or `ADVANCED` level. `app/services/evaluation.py` scores
answers from 0 to 10 using length, keyword coverage and specificity, then returns feedback and
missing keywords.

`app/services/provider.py` is deliberately narrow. It only supports `AI_PROVIDER=offline`; any
other value fails at startup instead of pretending to call a provider that is not configured.

### 4. Private history in MongoDB

`app/repositories/history.py` owns two collections:

- `resume_analyses`: one document per PDF analysis;
- `interview_sessions`: questions, answers, status and average score.

Every query includes the verified `userId` from the JWT. A browser cannot read another seeker's
history by changing an ID. MongoDB `_id` values are converted to `id`, and datetimes are converted
to ISO strings with `Z` before they leave the service.

### 5. Node API BFF

`services/node-api/src/services/ai-service.ts` is the internal client for Python. It forwards the
raw bearer token and `X-Request-Id`, keeps query-string building in one place and maps upstream
statuses to stable errors:

- `400/422` → `VALIDATION_ERROR`
- `401` → `UNAUTHENTICATED`
- `403` → `FORBIDDEN`
- `404` → `NOT_FOUND`
- `409` → `CONFLICT`
- `413` → `PAYLOAD_TOO_LARGE`
- `503` or network failure → `UPSTREAM_UNAVAILABLE`
- other non-2xx → `UPSTREAM_ERROR`

`services/node-api/src/middleware/raw-multipart.ts` keeps the PDF upload as raw bytes rather than
parsing it in Node. It checks the multipart header, rejects oversized uploads using both
`Content-Length` and streamed byte counting, then forwards the bytes unchanged to Python. This
avoids parsing the same file twice and keeps the original boundary intact.

`services/node-api/src/routes/ai-routes.ts` mounts the AI routes under `/api` behind
`requireIdentity` and `requireRole("JOB_SEEKER")`. Tests inject a fake `AiService` through
`createApp`, just as Phase 8 injects a fake `JavaService`.

### 6. Web pages

The web app adds four protected pages:

- `/resume` - upload a PDF and list previous analyses;
- `/resume/:id` - view the score, reasons, skills, suggestions and download the stored PDF;
- `/interview-prep` - choose category, level and question count, then list sessions;
- `/interview-prep/:id` - answer questions and review saved feedback.

`apps/web/src/lib/api.ts` now omits the JSON `Content-Type` for `FormData`, so the browser sets the
correct multipart boundary. It also adds `apiFetchBlob` for the private PDF download route. The
dashboard and main navigation link to the new tools, and non-seeker roles see a clear notice
instead of a broken request.

## Edge cases covered

- Missing, expired or wrong-role token: `401` or `403` before any AI work starts.
- JWKS unavailable: `503 UPSTREAM_UNAVAILABLE` instead of treating the token as valid.
- Invalid content type, non-PDF bytes, encrypted PDF, image-only PDF and oversized PDF: `400` or
  `413` with a plain message.
- Invalid UUIDs, too-long job descriptions, too-short answers and out-of-range question counts:
  rejected before persistence.
- Unknown analysis/session ID and access to another seeker's document: `404`.
- Duplicate answer attempt, closed session and unknown question ID: `409`/`404` without corrupting
  history.
- Python unavailable or unexpected upstream status: Node returns a stable `5xx` code and never
  leaks a Python stack trace.
- Browser FormData upload: no manually set JSON header, so multipart boundaries remain valid.
- File download: private route with `Cache-Control: no-store` and a sanitised
  `Content-Disposition` filename.

## Tests

- Python: 26 pytest tests cover extraction, scoring, question generation, auth, RBAC, uploads,
  history privacy, error codes and request IDs.
- Node: 46 Jest/Supertest tests cover auth/RBAC, raw multipart forwarding, filename sanitising,
  upload limits, error mapping, history/file routes and interview delegation.
- Web: 49 Jest/Testing Library tests cover API contracts, FormData headers, blob download, resume
  validation, analysis display, session generation and answer feedback.

## How to verify

```bash
npm install
cp .env.example .env

npm run check
npm run node:typecheck
npm run node:test
npm run node:build
npm run web:typecheck
npm run web:test
npm run web:build
npm run java:test

python3 -m venv services/python-ai-service/.venv
services/python-ai-service/.venv/bin/pip install -r services/python-ai-service/requirements.txt
npm run ai:test
```

For a manual browser check, start Postgres, MongoDB, the Java service, the Node API, the Python
service and the web app. Sign in as a job seeker, open `/resume`, upload a text-based PDF and open
the resulting analysis. Then open `/interview-prep`, generate questions and submit a written
answer.

## Interview notes

- Why Python? PDF extraction and text heuristics fit Python's libraries; ownership stays clear.
- Why an offline provider? It is deterministic, private by default and cheap to test. A real
  provider can be added behind `AIProvider` later without changing route contracts.
- Why does Node proxy the upload? The browser already trusts the Node API with its bearer token,
  and the BFF adds RBAC, size checks and one stable error vocabulary.
- Why forward raw multipart bytes? Avoids parsing the PDF twice and prevents accidental loss of
  file metadata or boundaries.
- Why include reasons in the rubric? Explainable scores build trust and give the UI useful content.
- Why scope history by the token subject? The identity comes from a signed JWT, not a request body,
  so changing an ID in the URL cannot expose another user's data.
- Why cap text and answer length? Bounds protect memory, response time and storage from abusive
  input.
