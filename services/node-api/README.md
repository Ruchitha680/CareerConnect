# Node API service (Express + TypeScript)

Owns platform services and acts as the **identity provider** for the whole system.

**Phase:** 4 (Express foundation, profiles, errors, logging), 5 (auth/RBAC), 7 (tracker),
8 (GraphQL), 9 (resume and AI BFF), 10 (recruiter/admin BFF), 13 (notifications). Phases 4, 5, 7,
8, 9, 10 and 13 are implemented.

## Phases 4 and 5 are implemented

- Port `4000`; `GET /health`, `GET /api/profiles/:id`, `PUT /api/profiles/:id`.
- Config validation in `src/config/env.ts`; app factory in `src/app.ts`; listener in `src/server.ts`.
- Zod validation, Pino request logs with `X-Request-Id`, Helmet, CORS and one global error handler.
- `ProfileService` enforces owner-or-admin access; `PgProfileRepository` uses parameterized SQL
  against `identity.users` + `identity.profiles`.
- Phase 5 adds `POST /api/auth/register`, `/login`, `/refresh`, `/logout`, `/verify-email`,
  `/forgot-password`, `/reset-password`, `GET /api/auth/me` and `GET /.well-known/jwks.json`.
- Access tokens are RS256 JWTs; refresh tokens are random, hashed and rotated. The Phase 4
  `X-Dev-*` identity shim is gone.

## Phase 8 GraphQL BFF

- `GET /graphql` describes the endpoint for an authenticated caller.
- `POST /graphql` accepts `query`, `variables` and `operationName` and requires the bearer token.
- Schema, validators, resolvers and error formatting live in `src/graphql/`.
- `JavaService` forwards authenticated calls to `JAVA_SERVICE_URL` and maps Java errors to stable
  `AppError` codes.
- GraphQL errors use `extensions.code`, `extensions.status` and `extensions.requestId`.

## Phase 9 AI BFF

- `AI_SERVICE_URL` and `AI_UPLOAD_MAX_BYTES` configure the internal Python client.
- `AiService` forwards the raw bearer token and `X-Request-Id` to FastAPI and maps upstream errors
  to the shared `AppError` codes.
- `rawMultipart` checks the multipart header and upload size, then forwards the original bytes to
  Python without parsing the PDF in Node.
- `/api/resumes/*` and `/api/interviews/*` require a `JOB_SEEKER` token. Tests inject a fake
  `AiService` through `createApp`.

## Phase 10 recruiter and admin BFF

- GraphQL adds recruiter workspace, posting, applicant, resume and interview operations plus admin
  analytics/moderation operations.
- `requireRecruiter`/`requireAdmin` stop wrong-role calls before any Java request.
- `jobPostingInputSchema` and `jobStatusSchema` validate new mutation inputs.
- `JavaService` forwards the bearer token to `/api/recruiter/**` and `/api/admin/**`; Java remains
  the owner of recruiter-data authorization.

## Phase 13 notifications and analytics

- `/api/notifications` exposes list, unread count, read, device-token, event, reminder-sync and
  admin analytics endpoints; GraphQL exposes matching operations.
- `NotificationService` creates deduplicated in-app records and best-effort email/push deliveries.
- `PgNotificationRepository` uses the existing `engagement` schema; `createApp` defaults to the
  in-memory adapter so tests and local UI work without a database.
- `SMTP_ENABLED`, `SMTP_PORT`, `SMTP_FROM` and `PUSH_ENABLED` control optional delivery adapters.
- Status and interview mutations publish notifications without failing the originating mutation.

## Responsibilities

| Area                | Details                                                                 |
| ------------------- | ----------------------------------------------------------------------- |
| Identity            | register, login, logout, email verification, password reset             |
| Tokens              | RS256 access JWT, rotating refresh tokens, JWKS endpoint                |
| Profiles            | job seeker, recruiter and admin profile data (Phase 4)                  |
| Application tracker | notes, status history and saved-job links (Phase 7)                     |
| Notifications       | in-app + email (local Mailpit) + FCM when configured (Phase 13)         |
| GraphQL BFF         | dashboard/profile aggregation, calls Java REST internally (Phase 8)     |
| AI BFF              | authenticated resume and interview proxy to Python (Phase 9)            |
| Recruiter/admin BFF | role-guarded GraphQL operations for workspace and moderation (Phase 10) |
| Learning module     | small MySQL-backed module that teaches SQL joins/indexing               |

## Run and test

```bash
npm install                 # from the repository root (npm workspace)
npm run node:typecheck
npm run node:test
npm run node:run
curl http://localhost:4000/health
curl http://localhost:4000/.well-known/jwks.json
```

Postman collection: `postman/CareerConnect-Node-API.postman_collection.json`.

## Module layout

```
src/
  config/        environment loading and validation
  routes/        Express routers
  controllers/   HTTP request/response handling
  services/      business logic
  repositories/  database access
  models/        table/collection types
  security/      RSA keys, JWT signing/verification, token hashing
  middleware/    JWT identity, RBAC, rate limiting, errors, request logging
  validators/    Zod schemas
  types/         local TypeScript types
  utils/         async handler helper
  app.ts         Express app wiring (importable by tests)
  server.ts      process entry point
test/
  support/       fake repository and app builder
  *.test.ts      Jest + Supertest route and middleware tests
```

Why this split: controllers stay thin, business rules are testable without HTTP,
and database access is swappable. The modular layout is also an interview-friendly
demonstration of separation of concerns.
