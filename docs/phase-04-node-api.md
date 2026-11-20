# Phase 4: Node API

Phase 4 gives the platform its second backend: a small Express + TypeScript service on port
`4000`. It is the beginning of the identity owner and it already serves real profile data from
the `identity` schema created in Phase 2. Login, tokens and RBAC are intentionally left for
Phase 5, so no fake login endpoint exists yet.

> **Phase 5 note:** the `X-Dev-User-Id` / `X-Dev-Roles` shim described below has been replaced by
> real JWT authentication. See [phase-05-auth-rbac.md](phase-05-auth-rbac.md).

## What we built

- A separate npm workspace `services/node-api` with Express 4, Zod, Pino, Helmet, CORS and `pg`.
- `config/env.ts`: validates environment variables once at startup and builds a safe `DATABASE_URL`.
- `app.ts`: creates the Express app so tests can use it without opening a real port; `server.ts`
  only starts the listener and shuts it down cleanly.
- Middleware: correlation id, structured JSON request logs, CORS, Helmet, Zod body validation,
  temporary local identity, role checking, unknown-route handling and one global error handler.
- Profiles: `ProfileRepository` interface + `PgProfileRepository` (parameterized SQL), a
  `ProfileService` that enforces ownership, and thin controllers/routers for get and replace.
- Custom errors (`AppError` and friends) that always produce the same JSON error shape.
- 17 Jest + Supertest tests, a Postman collection, and CI wiring for the Node workspace.

## Why a separate Node service

The Java service owns the job domain. The Node service owns identity, profiles, tracker notes,
notifications and later the GraphQL dashboard. Keeping the owners separate means one database
schema has one writer and each service can use the language and libraries that fit its job.
TypeScript is a good fit here because the same types will be reused by the web and mobile clients.

## How a request travels

```text
Browser / Postman
  -> JSON over HTTP :4000
  -> request id + structured log start
  -> Helmet + CORS + JSON parser
  -> router -> requireIdentity (temporary header in Phase 4)
  -> validateBody (Zod) for writes
  -> controller (thin)
  -> ProfileService (ownership rule)
  -> ProfileRepository (parameterized SQL)
  -> PostgreSQL identity.users + identity.profiles
  -> JSON response / global error JSON
  -> request log finished with status and duration
```

Controllers do not know SQL. Services do not know HTTP. Repositories do not know business
rules. That is why each layer can be tested on its own.

## Endpoints in Phase 4

| Method | Route               | Access           | Result                          |
| ------ | ------------------- | ---------------- | ------------------------------- |
| GET    | `/health`           | public           | liveness JSON                   |
| GET    | `/api/profiles/:id` | owner or `ADMIN` | profile JSON                    |
| PUT    | `/api/profiles/:id` | owner or `ADMIN` | validated replace, profile JSON |

Every response has an `X-Request-Id` header. Errors look like:

```json
{
  "error": {
    "code": "FORBIDDEN",
    "message": "You can only access your own profile",
    "requestId": "9f4c..."
  }
}
```

Codes used here: `VALIDATION_ERROR` (400), `UNAUTHENTICATED` (401), `FORBIDDEN` (403),
`NOT_FOUND` / `ROUTE_NOT_FOUND` (404), `CONFLICT` (409), `INTERNAL_ERROR` (500).

## The temporary local identity

Phase 5 owns real authentication. Until then, and only when `NODE_ENV !== production` and
`DEV_AUTH_ENABLED=true`, a caller may send:

```text
X-Dev-User-Id: 10000000-0000-4000-8000-000000000001
X-Dev-Roles: JOB_SEEKER
```

The user id must be a UUID and roles must be one of `JOB_SEEKER`, `RECRUITER`, `ADMIN`. In
production the headers are ignored and every protected route returns `401`. This keeps the API
honest: there is no production login bypass, and Phase 5 only replaces `requireIdentity`.

## Database rule

`PgProfileRepository` reads `identity.users` joined to `identity.profiles` with `$1` bindings,
never string-built SQL. The numeric columns arrive as strings from `pg`, so the mapper converts
them to numbers. `links` is JSONB and is sent with `JSON.stringify` plus an explicit `::jsonb`
cast.

## Logging rule

Pino writes one JSON object per request with `requestId`, `method`, `route`, `status` and
`durationMs`. It never logs query strings, bodies, passwords or tokens. Unexpected errors log
only the message plus correlation id; the HTTP response never contains a stack trace.

## Verification

```bash
npm install
npm run node:typecheck
npm run node:test
```

Result: 17 tests, 3 suites, all passing.

Live check against the seeded database:

```bash
DEV_AUTH_ENABLED=true npm run node:run
curl http://localhost:4000/health
curl -H 'X-Dev-User-Id: 10000000-0000-4000-8000-000000000001' \
     -H 'X-Dev-Roles: JOB_SEEKER' \
     http://localhost:4000/api/profiles/10000000-0000-4000-8000-000000000001
```

Live results: health returned `200` with an `X-Request-Id`, the seeded seeker profile returned
`200` with its real company-independent fields (`Asha Seeker`, skills `Java/SQL/React`), another
user's request returned `403`, a request with no identity returned `401`, and a `PUT` with the
same values returned `200` and refreshed `updatedAt`. Structured logs showed one line per request
with method, route, status and duration.

The Postman collection in `services/node-api/postman/` contains the same requests plus the
update, admin and unauthenticated cases.

## Simple summary

Phase 4 is the Express foundation. It can start, validate configuration, log clearly, return
predictable errors, and read/write a real profile from PostgreSQL. Authentication is the only
temporary part, and it is isolated in one middleware ready for Phase 5.

## Interview Q&A

**1. Why export the Express app from `app.ts` instead of starting the server there?**
Tests can import the app and use Supertest without binding a port. `server.ts` is the only
place that listens, which also makes graceful shutdown explicit.

**2. Why Zod at the boundary?**
Request bodies are untrusted. Zod validates and converts them once, then the rest of the code
receives a typed object. Invalid input becomes a consistent 400 before it reaches a service.

**3. Why a repository interface?**
`ProfileService` depends on behaviour, not on `pg`. Tests inject a small in-memory repository,
so business rules are tested without a database. The real implementation uses parameterized SQL.

**4. Why ownership and role checks together?**
A role says what a user type may do; ownership says which row they may do it to. A recruiter is
still denied access to another person's profile unless the role is `ADMIN`.

**5. Why a correlation id?**
One id ties the request log, the error JSON and the response header together. It makes a log
line findable without storing personal data.

**6. Why is the dev identity header safe here?**
It is disabled by default, rejected in production, and isolated in one middleware. Phase 5
replaces that middleware with RS256 JWT verification; controllers and services do not change.

**7. Why did we upgrade Zod to v4 and Jest to v30?**
The older versions had published advisories. Production dependencies now audit clean; the
remaining audit warnings are dev-only test-runner transitives with no non-breaking fix yet.

**8. What will Phase 5 add without restructuring the app?**
Register/login/logout, argon2id hashes, RS256 access tokens, rotating refresh cookies, JWKS,
and a real `requireIdentity` that fills the same `req.identity` object used today.
