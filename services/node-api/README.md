# Node API service (Express + TypeScript)

Owns platform services and acts as the **identity provider** for the whole system.

**Phase:** 4 (service skeleton), 5 (auth/RBAC), 7 (tracker), 8 (GraphQL), 13 (notifications)

## Responsibilities

| Area                | Details                                                     |
| ------------------- | ----------------------------------------------------------- |
| Identity            | register, login, logout, email verification, password reset |
| Tokens              | RS256 access JWT, rotating refresh tokens, JWKS endpoint    |
| Profiles            | job seeker, recruiter and admin profile data                |
| Application tracker | notes, status history and saved-job links                   |
| Notifications       | in-app + email (local Mailpit) + FCM when configured        |
| GraphQL BFF         | dashboard/profile aggregation, calls Java REST internally   |
| Learning module     | small MySQL-backed module that teaches SQL joins/indexing   |

## Port and routes

`4000`

- `POST /api/auth/*` - REST
- `/api/profile`, `/api/applications`, `/api/notifications` - REST
- `POST /graphql`, `GET /graphql` - Apollo Server
- `GET /.well-known/jwks.json` - public keys for Java and Python

## Module layout

```
src/
  config/        environment loading and validation
  routes/        Express routers
  controllers/   HTTP request/response handling
  services/      business logic
  repositories/  database access
  models/        table/collection types
  middleware/    auth, RBAC, errors, rate limiting, request logging
  validators/    Zod schemas
  types/         local TypeScript types
  graphql/       schema, resolvers and data sources
  app.ts         Express app wiring (importable by tests)
  server.ts      process entry point
```

Why this split: controllers stay thin, business rules are testable without HTTP,
and database access is swappable. The modular layout is also an interview-friendly
demonstration of separation of concerns.
