# Phase 5 - Authentication and RBAC

## Goal in plain words

Before Phase 5, the Node API trusted `X-Dev-User-Id` headers so local development was easy.
That is not real security. Phase 5 replaces the shim with real login, real tokens, and real
role checks. The Java job service now accepts only valid tokens from Node and checks roles
before changing data.

## What was built

### 1. Node API is the identity provider

New endpoints:

| Method | Endpoint                    | Purpose                                            |
| ------ | --------------------------- | -------------------------------------------------- |
| POST   | `/api/auth/register`        | create user, argon2id hash, verification token     |
| POST   | `/api/auth/verify-email`    | mark email verified; token works once              |
| POST   | `/api/auth/login`           | verify password, issue access JWT + refresh cookie |
| POST   | `/api/auth/refresh`         | rotate refresh token, issue a new access token     |
| POST   | `/api/auth/logout`          | revoke the whole refresh-token family              |
| POST   | `/api/auth/forgot-password` | create a single-use reset token                    |
| POST   | `/api/auth/reset-password`  | set a new password and revoke existing sessions    |
| GET    | `/api/auth/me`              | return the signed-in user from the access token    |
| GET    | `/.well-known/jwks.json`    | publish public keys for other services             |

`GET /health` stays public. Everything else requires `Authorization: Bearer <access token>`.

### 2. Tokens

- Access token: RS256 JWT, 15 minutes by default.
- Claims: `sub` (user id), `roles`, `iss`, `aud`, `jti`, `iat`, `exp`.
- Refresh token: 32 random bytes (256 bits), returned only in an httpOnly cookie at
  `Path=/api/auth`, stored as a SHA-256 hash in `identity.refresh_tokens`.
- Refresh rotation: every refresh revokes the old token and issues a new one.
- Reuse attack: if an already-used token is presented again, the whole family is revoked.
- Keys: RSA 2048 key pair generated on first start into `secrets/` (gitignored).

### 3. Passwords and safety

- Passwords are hashed with `@node-rs/argon2` using argon2id.
- Plain passwords are never logged or stored.
- Failed logins are counted; after 5 failures the account is locked for 15 minutes.
- Email verification and password-reset tokens are random, hashed, single-use and short-lived.
- `DEV_RETURN_EMAIL_TOKENS=true` returns tokens in the API response for local testing.
  Set it to `false` when a real mail sender is added.
- Auth routes have a small in-memory rate limit (`AUTH_RATE_LIMIT_MAX` per
  `AUTH_RATE_LIMIT_WINDOW_MS`).

### 4. Java job service is now a resource server

- Added `spring-boot-starter-oauth2-resource-server`.
- Java fetches Node's JWKS, verifies signature, issuer, audience and expiry.
- `roles` from the JWT become `ROLE_JOB_SEEKER`, `ROLE_RECRUITER`, `ROLE_ADMIN` authorities.
- Read endpoints are available to all three roles.
- Creating/updating jobs, companies and recruiters requires `RECRUITER` or `ADMIN`.
- Interviews require `RECRUITER` or `ADMIN`.
- Swagger, Actuator and API docs stay public.
- Existing controller tests still bypass filters; new `SecurityConfigTest` checks filters directly.

## Important file changes

- `services/node-api/src/config/env.ts`: JWT, email-token and rate-limit configuration.
- `services/node-api/src/security/keys.ts`: RSA key generation, loading and JWKS material.
- `services/node-api/src/security/token-service.ts`: signing, verifying and hashing tokens.
- `services/node-api/src/services/auth-service.ts`: register/login/refresh/reset business rules.
- `services/node-api/src/repositories/pg-auth-repository.ts`: SQL for users, credentials,
  refresh tokens and email tokens.
- `services/node-api/src/middleware/require-identity.ts`: now verifies bearer JWTs.
- `services/node-api/src/middleware/rate-limit.ts`: small local auth limiter.
- `services/node-api/src/routes/auth-routes.ts`, `jwks-routes.ts`: new public endpoints.
- `services/java-job-service/src/main/java/com/careerconnect/jobs/config/SecurityConfig.java`:
  JWT validation and RBAC rules.
- `services/java-job-service/src/main/resources/application.yml`: `JWKS_URI`, `JWT_ISSUER`,
  `JWT_AUDIENCE` and separate `JAVA_DB_URL`.

## Run locally

```bash
cp .env.example .env
npm install
npm run node:run
```

On first start Node creates:

```text
secrets/jwt-private.pem
secrets/jwt-public.pem
```

Register or log in:

```bash
curl -X POST http://localhost:4000/api/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"email":"seeker@careerconnect.local","password":"StrongPassword123!"}'
```

Copy the `accessToken`, then call the Java service:

```bash
curl http://localhost:8081/api/jobs \
  -H "Authorization: Bearer $ACCESS_TOKEN"
```

## Verification performed

```text
npm run node:typecheck        passed
npm run node:test            30 tests passed, 4 suites
npm run java:test            26 tests passed
npm run check:structure       passed
```

## Notes / not in this phase

- Real email delivery is not wired; local token return is enabled by default.
- Google/Firebase login remains configuration-driven and has no fake implementation.
- Internal `internal:*` service tokens for the Phase 8 GraphQL BFF are not needed yet;
  they will be added when Node starts calling Java on behalf of a user.
- Python AI service JWT validation belongs to its own phase.
