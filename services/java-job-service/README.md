# Java Job Service (Spring Boot)

The relational heart of CareerConnect: jobs, recruiters, applications and interviews.

**Phase:** 3 (CRUD + search), 5 (resource-server security), 14 (full tests)

## Stack

Java 17, Spring Boot 3, Spring MVC, Spring Data JPA, Hibernate, Spring Security,
PostgreSQL, Flyway, Maven (wrapper), springdoc-openapi, JUnit 5, Mockito, Testcontainers.

## Port

`8081` — Swagger UI at `/swagger-ui.html`

## Package layout

```
com.careerconnect.jobs
  config/        security, CORS, OpenAPI, Jackson
  security/      JWT converter, role checks
  controller/    REST endpoints (thin)
  dto/           request/response records with validation
  mapper/        entity <-> DTO mapping
  service/       business logic (interfaces + implementations)
  repository/    Spring Data JPA interfaces + Specifications for filtering
  entity/        JPA entities (Hibernate)
  exception/     custom exceptions + @RestControllerAdvice
```

## API surface (planned)

- `GET /api/jobs` with search, filters, sorting and pagination
- `GET /api/jobs/{id}`
- `POST|PUT|DELETE /api/jobs/{id}` (recruiter/admin)
- `POST /api/jobs/{id}/apply`, `GET /api/applications/me`
- `PATCH /api/applications/{id}/status` (recruiter/admin)
- `POST /api/applications/{id}/notes`
- `POST /api/interviews`, `GET /api/interviews/me`
- `POST /api/jobs/{id}/save`, `DELETE /api/jobs/{id}/save`

## Security model

Stateless OAuth2 resource server: validates RS256 JWTs issued by the Node API against
its JWKS endpoint. Roles come from the `roles` claim and are enforced with
`@PreAuthorize`. Service-to-service calls use short-lived `internal:*` tokens.

## Teaching focus

OOP (interfaces, inheritance, abstraction), dependency injection, annotations,
collections, streams, exception handling, JPA relationships and query methods.
