# Testing and security

## 1. Test strategy

Test the smallest unit that can prove the behaviour, and keep one realistic integration path
per critical flow.

| Level       | What it proves                                                 | Tools                                                               |
| ----------- | -------------------------------------------------------------- | ------------------------------------------------------------------- |
| Static      | Types, formatting, structure, project rules                    | TypeScript, Prettier, repository scripts                            |
| Unit        | Business rules in isolation, mocked collaborators              | JUnit 5 + Mockito, Jest, pytest                                     |
| Integration | Real HTTP + real database behaviour                            | Supertest, Testcontainers, FastAPI TestClient + Mongo test database |
| Component   | UI behaviour from the user's point of view                     | React Testing Library, jest-expo, Flutter widget tests              |
| Contract    | API request/response shapes, error codes                       | OpenAPI schema checks, GraphQL query tests                          |
| End-to-end  | Login → apply → track → analyse happy paths                    | Postman collection plus scripted API flow                           |
| Manual      | Visual quality, responsiveness, dark/light mode, accessibility | Browser and device checks                                           |

## 2. Coverage expectations by phase

| Phase | Required before merge                                                                                      |
| ----- | ---------------------------------------------------------------------------------------------------------- |
| 1     | `npm run check` and compose validation                                                                     |
| 2     | Migration up/down scripts execute; seed runs; constraint tests                                             |
| 3     | Service unit tests with Mockito; MockMvc controller tests; validation and 404/409 paths; live DB smoke run |
| 4     | Controller tests with Supertest: success, validation error, unauthorized, forbidden                        |
| 5     | Login/refresh/reuse-detection tests; expired token tests; RBAC matrix per role                             |
| 6     | Auth form and protected-route component tests                                                              |
| 7     | Filter/pagination tests; apply and tracker CRUD tests, including ownership denial                          |
| 8     | Resolver tests and GraphQL error shape tests                                                               |
| 9     | Extraction, scoring determinism and answer-evaluation tests with fixtures                                  |
| 10    | Recruiter ownership and admin-only access tests                                                            |
| 11-12 | Navigation and API integration tests for core flows                                                        |
| 13    | Notification fan-out tests; analytics math tests                                                           |
| 14    | `npm run test:all` green; security checklist reviewed; no flaky tests; skip link and 429 limits tested     |
| 15    | CI runs every suite; images build from a clean checkout                                                    |
| 16    | Deployment Blueprint reviewed and manual smoke steps documented                                            |
| 17    | `npm run deploy:smoke` passes against the deployed environment                                             |

## 3. Testing rules

- No test calls a paid AI provider or real email server.
- Deterministic fixtures for PDFs and job descriptions live in each service's test folder.
- Tests create their own data and clean up; no test depends on another test's state.
- A bug fix includes the test that would have caught it.
- Flaky tests are fixed or removed, never ignored.

## 4. Security controls

| Control           | Implementation                                                                        | Phase    |
| ----------------- | ------------------------------------------------------------------------------------- | -------- |
| Password storage  | argon2id with per-user salt; no plaintext or reversible storage                       | 5        |
| Token integrity   | RS256 signatures; `iss`, `aud`, `exp` verified by every service                       | 5        |
| Session safety    | Rotating refresh tokens, reuse detection, revocation on logout                        | 5        |
| Authorization     | Role claims + per-resource ownership checks; Spring `@PreAuthorize`; Node middleware  | 3, 5     |
| Input validation  | Zod at Node boundaries; Jakarta Bean Validation in Java; Pydantic in Python           | 3, 4, 9  |
| SQL injection     | Parameterized queries, JPA/Spring Data, Knex bindings; no string-built SQL from input | 2, 3, 4  |
| Rate limiting     | Per-IP and per-account limits on auth and AI endpoints                                | 5, 9, 14 |
| CORS              | Allowlist of web origin and app schemes only                                          | 3, 4     |
| Secure headers    | Helmet in Node; security headers in Java; HSTS at the host                            | 4, 14    |
| File upload       | PDF-only, size limit, content-type and magic-byte checks, random storage names        | 9        |
| Secrets           | Environment variables only; `.env` ignored; safe placeholders in `.env.example`       | 1        |
| Error handling    | Central handlers; no stack traces or internals in responses; correlation ids in logs  | 3, 4     |
| Logging           | Structured logs without passwords, tokens, resume contents or personal data           | 4        |
| Dependency safety | Lockfile, automated audit in CI, review before upgrades                               | 15       |
| Admin safety      | Separate role, audited actions for moderation and user management                     | 10       |
| Cloud rule        | Repository check forbids Amazon-hosted services                                       | 1        |

## 5. Local-first security notes

- Development defaults are public placeholders and are labelled as such.
- Firebase and AI keys are optional; when absent, offline adapters run and no request leaves
  the machine.
- The JWKS endpoint is public by design, but only public keys are served.
- Refresh tokens live in `httpOnly`, `Secure` (outside local development), `SameSite` cookies;
  mobile clients use platform secure storage.
