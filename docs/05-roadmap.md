# Roadmap

Each phase adds working code, tests, docs and a demo. The next phase does not start until the
current one is verified. Branch names are used when branch-based work is requested.

| #   | Phase                       | Branch                             | Main deliverables                                                                                                                               | Tag       | Status |
| --- | --------------------------- | ---------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- | --------- | ------ |
| 1   | Foundation                  | `phase/01-foundation`              | Architecture, monorepo layout, tooling, checks, compose skeleton, CI skeleton, docs                                                             | `v0.1.0`  | Done   |
| 2   | Database design             | `phase/02-database`                | Postgres/Mongo/MySQL schemas, migrations, seed data, ER diagrams, indexes                                                                       | `v0.2.0`  | Done   |
| 3   | Java job service            | `phase/03-java-job-service`        | Spring Boot jobs CRUD, search/filters, pagination, validation, exceptions, Swagger, JUnit/Mockito                                               | `v0.3.0`  | Done   |
| 4   | Node API                    | `phase/04-node-api`                | Express modular service, profiles, custom errors, logging, Postman collection                                                                   | `v0.4.0`  | Done   |
| 5   | Auth and RBAC               | `phase/05-auth-rbac`               | Register/login/logout, email verification, reset, refresh rotation, RS256/JWKS, Google login (optional), Java resource server, protected routes | `v0.5.0`  | Done   |
| 6   | Web foundation              | `phase/06-web-foundation`          | React app shell, Tailwind design system, routing, theme (dark/light), auth pages, loading/error/empty states                                    | `v0.6.0`  | Done   |
| 7   | Jobs and tracker            | `phase/07-jobs-tracker`            | Job search UI, details, save, apply, tracker CRUD, notes, interview dates, saved jobs                                                           | `v0.7.0`  | Done   |
| 8   | GraphQL and Apollo          | `phase/08-graphql-apollo`          | Schema, queries, mutations, resolvers, validation, error format, Apollo Client dashboard                                                        | `v0.8.0`  | Done   |
| 9   | Resume and AI               | `phase/09-resume-ai`               | PDF upload/view, extraction, skills, scoring, suggestions, question generation, answer evaluation, history                                      | `v0.9.0`  | Done   |
| 10  | Recruiter and admin         | `phase/10-recruiter-admin`         | Recruiter dashboard, postings, applicants, resume access, status updates, interviews; admin moderation and analytics                            | `v0.10.0` | Done   |
| 11  | React Native app            | `phase/11-mobile-rn`               | Expo app: auth, jobs, apply, tracker, resume, interview prep, notifications, profile                                                            | `v0.11.0` | Done   |
| 12  | Flutter demo                | `phase/12-mobile-flutter`          | Flutter login, search, details, apply against the same APIs                                                                                     | `v0.12.0` | Done   |
| 13  | Notifications and analytics | `phase/13-notifications-analytics` | In-app/email/FCM notifications, reminders, analytics dashboard with charts                                                                      | `v0.13.0` | Done   |
| 14  | Testing and hardening       | `phase/14-testing-hardening`       | Full unit/integration/auth suites, security review, accessibility and performance passes                                                        | `v0.14.0` | Done   |
| 15  | Docker and CI/CD            | `phase/15-docker-cicd`             | Service Dockerfiles, full compose stack, multi-job GitHub Actions, image builds                                                                 | `v0.15.0` | Done   |
| 16  | Deployment and docs         | `phase/16-deployment`              | Render deployment, environment guide, API/GraphQL docs, README, resume description, interview Q&A                                               | `v1.0.0`  | Done   |
| 17  | Deployment smoke tests      | `phase/17-deployment-smoke`        | Automated HTTP checks for deployed Node, Java, Python and web URLs; configurable runner                                                         | `v1.1.0`  | Done   |
| 18  | Profile management          | `phase/18-profile-management`      | Web/mobile profile editor backed by existing Node profile API, with owner-only access and tests                                                 | `v1.2.0`  | Done   |

## Phase 1 exit criteria (met)

- [x] Architecture documented with diagrams and ownership tables.
- [x] Monorepo structure and folder contracts created.
- [x] Shared domain types compile under strict TypeScript.
- [x] Database containers defined with healthchecks.
- [x] Repository checks implemented and wired into CI.
- [x] Branch, commit and definition-of-done rules documented.

## Phase 2 exit criteria (met)

- [x] PostgreSQL schemas, constraints and indexes created by versioned migrations.
- [x] Demo seed data loads repeatedly without duplicates.
- [x] MongoDB collections, validators and indexes created with demo documents.
- [x] MySQL learning schema and seed data written with a verification script.
- [x] ER diagrams created for all three databases.
- [x] Real assertions run against PostgreSQL and MongoDB; constraint rules rejected bad data.

## Phase 3 exit criteria (met)

- [x] Spring Boot service starts against the real `jobs` schema with `ddl-auto=validate`.
- [x] Companies, recruiters, jobs, applications, notes, interviews and saved jobs have REST endpoints.
- [x] Job search supports query, location, enums, salary range, skills, sorting and pagination.
- [x] Bean Validation and a global exception handler return clear 400/404/409 responses.
- [x] Swagger UI exposes the API at `/swagger-ui.html`.
- [x] Mockito and MockMvc tests pass; live search against seeded PostgreSQL returns real data.

## Phase 4 exit criteria (met)

- [x] Express + TypeScript workspace starts on port 4000 with validated configuration.
- [x] Health, get-profile and update-profile routes run against the real `identity` schema.
- [x] Zod validates request bodies; Zod, app and database errors share one JSON shape.
- [x] Pino logs every request with a correlation id and no personal data.
- [x] Owner-or-admin rule and the temporary local identity are covered by Supertest tests.
- [x] Postman collection and CI node-tests job are in place; 17 tests pass.

## Phase 5 exit criteria (met)

- [x] argon2id password hashing, register, login, logout, email verification and password reset work.
- [x] RS256 access JWTs come from Node with a JWKS endpoint; refresh tokens are hashed and rotated.
- [x] Refresh reuse revokes the family; password reset revokes all sessions for that user.
- [x] JWT middleware replaces the Phase 4 dev headers; RBAC roles are `JOB_SEEKER`, `RECRUITER`, `ADMIN`.
- [x] Java validates issuer, audience, signature and roles from Node's JWKS before allowing writes.
- [x] Node and Java auth/security tests pass; no fake Google login path exists.

## Phase 6 exit criteria (met)

- [x] Vite + React + TypeScript web workspace builds and is wired into root scripts and CI.
- [x] Tailwind design system with reusable button, card, field, alert, spinner and state components.
- [x] Client routing with public pages, one protected route and a not-found page.
- [x] Theme follows the device system setting on web, Expo and Flutter.
- [x] Register, verify, login, forgot/reset password and logout call the real Node API.
- [x] Session restoration via refresh cookie, with access token kept only in memory.
- [x] Auth form, protected-route, API, theme and UI-state tests pass (13 tests).

## Phase 7 exit criteria (met)

- [x] Job search filters, pagination and details call the Java service with the bearer token.
- [x] Job seekers can save, unsave and list saved jobs through real Java endpoints.
- [x] Job seekers can apply with a resume URL and cover letter; applications load in the tracker.
- [x] Application status updates and notes are stored by the Java service.
- [x] Interview dates, mode, link and status are visible; recruiters/admin can schedule and update.
- [x] RBAC lets seekers save jobs and read interviews without opening job writes.
- [x] Route, layout, dashboard, Java API contract and component tests pass (31 web tests).

## Phase 8 exit criteria (met)

- [x] Authenticated `GET /graphql` and `POST /graphql` run behind the existing JWT middleware.
- [x] Schema, enums, inputs, queries and mutations cover dashboard/profile aggregation and tracker writes.
- [x] Resolvers call Java REST through a typed Node BFF client with the forwarded bearer token.
- [x] Zod validation and AppError mapping produce stable GraphQL `extensions.code` values.
- [x] Apollo Client adds the in-memory token, queries the dashboard and refetches after save mutations.
- [x] Resolver, client and dashboard tests pass (38 Node tests, 33 web tests).

## Phase 9 exit criteria (met)

- [x] FastAPI service validates JWT/JWKS and restricts AI routes to job seekers.
- [x] Text-based PDFs are uploaded, validated, stored locally and available through a private file route.
- [x] Skill extraction, explainable 100-point scoring and concrete suggestions are returned.
- [x] Interview questions and answer feedback are generated by the deterministic offline provider.
- [x] Resume analyses and interview sessions are stored privately in MongoDB.
- [x] Node BFF forwards raw multipart uploads and maps upstream errors to stable codes.
- [x] Web pages cover upload, analysis detail, question generation and answer submission.
- [x] Python, Node and web tests pass (26 Python tests, 46 Node tests, 49 web tests).

## Phase 10 exit criteria (met)

- [x] Recruiter endpoints resolve the JWT subject to a recruiter and reject another recruiter's data.
- [x] Recruiters can list postings, create drafts, publish/close roles and review owner-scoped applicants.
- [x] Authorized resume references, applicant stages and interview scheduling/status updates are available.
- [x] Admins can view analytics, review reported jobs and publish or close moderated postings.
- [x] Route-level role guards hide and protect recruiter/admin pages.
- [x] Java, Node and web tests cover ownership, admin-only access and the new GraphQL/web flows.

## Phase 11 exit criteria (met)

- [x] Expo + TypeScript app is an npm workspace with typecheck, Jest and CI jobs.
- [x] Refresh token is stored in SecureStore and the access token stays in memory.
- [x] Protected routes cover login, register, jobs, apply, tracker and profile.
- [x] Resume upload/analysis and interview practice call the existing Node BFF.
- [x] Interview reminders and push-token registration use Expo Notifications.
- [x] GraphQL dashboard counts use the existing Apollo schema.
- [x] Mobile API, notification and UI tests pass (35 tests).

## Phase 12 exit criteria (met)

- [x] Flutter app runs with `http` and `provider`, and has analyze/test scripts in CI.
- [x] Login, job search with filters, job details and apply work against the same APIs.
- [x] Configurable Node/Java base URLs are supplied through `--dart-define`.
- [x] Bearer auth and the shared error shape are handled in one injectable API client.
- [x] Loading, empty and error states are explicit in the widgets.
- [x] Flutter analyze is clean and 15 API/UI tests pass.

## Phase 13 exit criteria (met)

- [x] Notification repository adapters cover in-memory tests and the existing engagement tables.
- [x] In-app, email (Nodemailer/Mailpit) and Expo push delivery are injectable and optional.
- [x] Status and interview mutations publish deduplicated notifications.
- [x] Interview reminders can be generated from upcoming Java interviews.
- [x] Web inbox and Expo screen list, register and mark notifications read.
- [x] Admin analytics shows Recharts charts for stages, notification types and daily events.
- [x] Node 58, web 56 and Expo 41 tests pass with no cloud services required.

## Phase 14 exit criteria (met)

- [x] `npm run test:all` runs every typecheck and test suite from a clean checkout.
- [x] Flaky admin analytics test waits for both GraphQL queries.
- [x] Rate-limited requests return `429 RATE_LIMITED` with `Retry-After`; AI routes are limited.
- [x] Rate-limit buckets expire and are capped to avoid unbounded memory use.
- [x] Web layout has a working skip link and labelled navigation/theme controls.
- [x] Node 60, web 57, Expo 41, Java 42, Python 26 and Flutter 15 tests pass.

## Phase 15 exit criteria (met)

- [x] Node, Java, Python and web have production-style multi-stage Dockerfiles.
- [x] Compose starts databases, Mailpit, migrations, APIs and the web app as one stack.
- [x] Database setup runs once before the APIs start; seed data is loaded automatically.
- [x] `npm run images:build` builds all four images from the repository root.
- [x] CI validates compose and builds every image from a clean checkout.
- [x] No cloud credentials or paid services are required.

## Phase 16 exit criteria (met)

- [x] `render.yaml` defines PostgreSQL, setup cron, three Docker services and a static web site.
- [x] Secret values are supplied through `sync: false` prompts or `fromDatabase` references.
- [x] Health checks cover Node, Java and Python; the static site has an SPA rewrite.
- [x] `npm run deploy:check` validates the Blueprint shape and is wired into `npm run check` and CI.
- [x] Phase note covers environment variables, first-deploy order, operations and interview Q&A.
- [x] API/GraphQL reference and resume description are written and linked from the README and docs index.
- [x] No cloud credentials are committed and the no-Amazon-services rule still passes.

## Phase 17 exit criteria (met)

- [x] `npm run deploy:smoke` checks Node health/JWKS, Java docs, Python health and web/SPA routes.
- [x] Base URLs and timeout are configurable through `SMOKE_*` environment variables.
- [x] The runner reports each check and exits non-zero when any check fails.
- [x] `.env.example`, README, docs index and testing guide document the new command.
- [x] The runner passes against a local mock and `npm run check` passes.

## Phase 18 exit criteria (met)

- [x] Web `/profile` loads and updates the signed-in user's profile through the Node API.
- [x] Mobile profile screen edits and saves the same core profile fields.
- [x] Server-side owner/admin access rules remain enforced for profile reads/updates.
- [x] Dashboard and navigation expose the profile editor.
- [x] Web/mobile typechecks and focused profile tests pass.

## Sequencing notes

- Phase 2 precedes code so every service starts against real schemas.
- Phase 5 precedes UI features so nothing is built against temporary auth.
- Phase 8 follows Phase 7 because GraphQL aggregates data that must already exist.
- Phase 14 is a dedicated hardening pass, not a substitute for per-phase tests.
- Phase 17 follows Phase 16 because it verifies the deployed stack described there.
- Phase 18 builds on Phase 4/5 profile and auth foundations by exposing profile editing in clients.
