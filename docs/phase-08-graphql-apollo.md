# Phase 8 - GraphQL and Apollo

Phase 7 connected the React app to the Java job service with REST. Phase 8 adds one GraphQL
endpoint on the Node API so the dashboard can load a profile, saved jobs, applications and
interviews in one request. The web app now uses Apollo Client for that request and for save and
unsave mutations.

Nothing is mocked. The GraphQL resolvers call the same Java REST endpoints that the Phase 7 pages
call, and the access token from the Node API is forwarded to Java.

## What changed, in order

### 1. Dependencies and configuration

- `services/node-api/package.json` adds `graphql`.
- `apps/web/package.json` adds `@apollo/client`, `graphql` and `rxjs`.
- `services/node-api/src/config/env.ts` adds `JAVA_SERVICE_URL` with the default
  `http://localhost:8081`. `.env.example` already documented this variable.

`graphql` stays on major version 16 because the Node API compiles to CommonJS. Apollo Client 4
accepts GraphQL 16 and React 19.

### 2. Node Java service client

`services/node-api/src/services/java-service.ts` is the internal BFF client. It owns the Java URL,
the bearer header, query-string building, JSON bodies, 204 handling and error mapping:

- Java `400` becomes `VALIDATION_ERROR`.
- Java `401` becomes `UNAUTHENTICATED`.
- Java `403` becomes `FORBIDDEN`.
- Java `404` becomes `NOT_FOUND`.
- Java `409` becomes `CONFLICT`.
- network failures become `UPSTREAM_UNAVAILABLE`.
- other non-2xx responses become `UPSTREAM_ERROR`.

This keeps Java response details inside the Node service and gives GraphQL one error vocabulary.

### 3. GraphQL schema and context

`services/node-api/src/graphql/schema.ts` defines enums, object types, filter inputs and the
`Query` and `Mutation` roots.

Queries:

- `me`
- `dashboard`
- `jobs(filters)`
- `job(id)`
- `savedJobs`
- `applications`
- `interviews`

Mutations:

- `updateMyProfile(input)`
- `saveJob(id)`
- `unsaveJob(id)`
- `applyToJob(input)`
- `updateApplicationStatus(id, status)`
- `addApplicationNote(id, input)`
- `scheduleInterview(input)`
- `updateInterviewStatus(id, status)`

`services/node-api/src/graphql/context.ts` carries the verified identity, raw access token and
`X-Request-Id` into resolvers. The token is needed because Java validates the same RS256 JWT.

### 4. Validation and error format

`services/node-api/src/graphql/validators.ts` uses Zod for UUIDs, filters, profile patches, apply
input, notes, interviews and status enums. Rejecting unknown fields here prevents accidental
contract drift.

`services/node-api/src/graphql/errors.ts` converts resolver and parser failures into GraphQL
errors with stable extensions:

```json
{
  "message": "Input validation failed",
  "extensions": {
    "code": "VALIDATION_ERROR",
    "status": 400,
    "requestId": "...",
    "details": { "formErrors": ["A valid UUID is required"] }
  }
}
```

This mirrors the REST `{ error: { code, message, requestId } }` shape while following GraphQL's
`errors[].extensions` convention.

### 5. Resolvers and route

`services/node-api/src/graphql/resolvers.ts` connects GraphQL fields to `ProfileService` and
`JavaService`. It also enforces RBAC:

- job seekers (or admins) can save, unsave, apply and add their own notes;
- recruiters (or admins) can change application status, schedule interviews and update interview
  status;
- profile access remains owner-or-admin through `ProfileService`.

`Dashboard.profile.links` is converted from a record into a list of `ProfileLink` objects because
GraphQL has no built-in JSON scalar.

`services/node-api/src/routes/graphql-routes.ts` mounts `GET /graphql` and `POST /graphql` behind
`requireIdentity`. It builds the schema once, runs `graphql()` with a custom field resolver, and
formats all errors. A bare authenticated `GET /graphql` returns service metadata; queries are sent
with `POST`.

`services/node-api/src/routes/index.ts` and `services/node-api/src/app.ts` wire the route into the
Express app. Tests can inject a fake `JavaService` through the app factory.

### 6. Apollo Client on the web

`apps/web/src/features/graphql/client.ts` creates one Apollo client with an `HttpLink` to
`${API_BASE_URL}/graphql` and a `setContext` link that adds the in-memory bearer token.

`apps/web/src/features/graphql/WebApolloProvider.tsx` reads `accessToken` from `AuthProvider` and
rebuilds the client only when that token changes. `apps/web/src/app/App.tsx` places it inside
`AuthProvider`, so protected pages always have the current token.

`apps/web/src/features/graphql/dashboard.ts` holds the `Dashboard` query and the `SaveJob` and
`UnsaveJob` mutations. Both mutations refetch the dashboard query instead of hand-editing the
Apollo cache.

### 7. GraphQL dashboard

`apps/web/src/features/dashboard/DashboardPage.tsx` now renders:

- saved job, application and interview counts;
- saved job titles and profile skills;
- recommended jobs from Java with save and unsave buttons;
- recent application statuses and interview dates.

REST pages from Phase 7 are unchanged. GraphQL is used where aggregation helps; job search and
detailed REST screens remain on the existing clients.

## Tests

- `services/node-api/test/graphql.test.ts` covers authenticated access, dashboard aggregation,
  save mutation, RBAC, Zod validation extensions and Java error-code mapping with a fake
  `JavaService`.
- `apps/web/test/graphql-client.test.ts` checks the GraphQL URL and bearer header.
- `apps/web/test/dashboard-page.test.tsx` renders the dashboard from a mocked `Dashboard` query
  result with `MockedProvider`.

## How to verify

```bash
npm run check
npm run node:typecheck
npm run node:test
npm run web:typecheck
npm run web:test
npm run web:build
npm run java:test
```

For a manual browser check, start Postgres, the Java service, the Node API and the web app, then
sign in and open `/dashboard`. The dashboard must come from `POST /graphql`, and the Node API must
forward Java calls with the same bearer token.

## Interview notes

- A BFF reduces chatty browser requests without moving business ownership out of Java.
- Authorization stays in the service that owns the data; GraphQL is another authenticated client
  of Java, not a back door around RBAC.
- Zod input schemas and GraphQL enums give runtime and compile-time contract checks.
- A custom field resolver lets graphql-js use a plain resolver map without adding a second schema
  library.
- Stable error extensions let the UI show useful validation messages without leaking stack traces.
