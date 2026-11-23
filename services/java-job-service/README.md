# Java Job Service (Spring Boot)

The relational job domain for CareerConnect: companies, recruiters, jobs, applications,
notes, interviews and saved jobs.

**Phase:** 3-10 complete. Phase 10 adds owner-scoped recruiter endpoints and admin-only
moderation/analytics on top of the JWT/RBAC resource server.

## Stack

Java 17, Spring Boot 3.3, Spring MVC, Spring Data JPA, Hibernate, PostgreSQL,
Spring Security (temporary local CORS/stateless setup), springdoc-openapi, Maven wrapper,
JUnit 5, Mockito and MockMvc.

The `jobs` schema is created by `database/postgres/migrations/V3__jobs.sql`. This service runs
`ddl-auto: validate`; it does not create or migrate tables itself.

## Port

`8081` — Swagger UI at `/swagger-ui.html`, OpenAPI JSON at `/v3/api-docs`.

## Local run

```bash
npm run db:setup
cd services/java-job-service
JAVA_DB_URL='jdbc:postgresql://localhost:5433/careerconnect?currentSchema=jobs' \
DB_USER=careerconnect \
DB_PASSWORD=careerconnect_dev \
./mvnw spring-boot:run
```

For the native PostgreSQL server used during development:

```bash
JAVA_DB_URL='jdbc:postgresql://localhost:5432/careerconnect?currentSchema=jobs' \
DB_USER=ruchitha \
DB_PASSWORD='' \
./mvnw spring-boot:run
```

## Tests

```bash
npm run java:test
```

## Package layout

```
com.careerconnect.jobs
  config/        CORS, stateless security, OpenAPI
  controller/    REST endpoints (thin)
  dto/           request/response records with validation
  mapper/        entity <-> DTO mapping
  service/       business logic (interfaces + implementations)
  repository/    Spring Data JPA repositories and search Specification
  entity/        JPA entities matching the jobs schema
  exception/     custom exceptions and @RestControllerAdvice
```

## API surface

| Method            | Path                                      | Purpose                                     |
| ----------------- | ----------------------------------------- | ------------------------------------------- |
| `GET`             | `/api/jobs`                               | Search with filters, sorting and pagination |
| `GET`             | `/api/jobs/{id}`                          | Job details                                 |
| `POST`            | `/api/jobs`                               | Create job                                  |
| `PUT`             | `/api/jobs/{id}`                          | Update job                                  |
| `DELETE`          | `/api/jobs/{id}`                          | Delete job                                  |
| `POST` / `DELETE` | `/api/jobs/{id}/save?userId=...`          | Save/unsave job                             |
| `POST`            | `/api/applications`                       | Apply to a published job                    |
| `GET`             | `/api/applications/me?seekerId=...`       | My applications                             |
| `PATCH`           | `/api/applications/{id}/status`           | Update application status                   |
| `POST` / `GET`    | `/api/applications/{id}/notes`            | Add/read notes                              |
| `POST`            | `/api/interviews`                         | Schedule interview                          |
| `GET`             | `/api/interviews/me?seekerId=...`         | My interviews                               |
| `PATCH`           | `/api/interviews/{id}/status`             | Update interview status                     |
| `POST` / `GET`    | `/api/companies`                          | Create/list companies                       |
| `POST` / `GET`    | `/api/recruiters`                         | Create/list recruiters                      |
| `GET`             | `/api/recruiter/workspace`                | Recruiter dashboard counts                  |
| `GET` / `POST`    | `/api/recruiter/postings`                 | List/create owned postings                  |
| `PATCH`           | `/api/recruiter/postings/{id}/status`     | Publish/close an owned posting              |
| `GET`             | `/api/recruiter/applications`             | Owner-scoped applicants                     |
| `PATCH`           | `/api/recruiter/applications/{id}/status` | Update candidate stage                      |
| `GET`             | `/api/recruiter/applications/{id}/resume` | Authorized resume reference                 |
| `GET` / `POST`    | `/api/recruiter/interviews`               | List/schedule owned interviews              |
| `PATCH`           | `/api/recruiter/interviews/{id}/status`   | Update owned interview status               |
| `GET`             | `/api/admin/analytics`                    | Platform counts                             |
| `GET`             | `/api/admin/jobs`                         | Jobs by moderation status                   |
| `PATCH`           | `/api/admin/jobs/{id}/status`             | Publish/close a reported job                |

Search accepts `query`, `location`, `workMode`, `employmentType`, `experienceLevel`,
`minSalary`, `maxSalary` and repeated `skills` parameters. Default page size is 20 and
default sort is `postedAt,desc`. Only `PUBLISHED` jobs are returned.

## Error shape

Validation errors return `400`, missing records `404`, duplicates `409` and unexpected errors
`500` with a JSON body: `timestamp`, `status`, `error`, `message`, `path`.

## Security status

Phase 3 endpoints are open locally with CORS configured for the web app. Phase 5 replaces this
with an OAuth2 resource server that validates the Node API's RS256 JWTs against its JWKS
endpoint and enforces roles with `@PreAuthorize`.

## Teaching focus

Plain Java records, interfaces, dependency injection, JPA relationships, criteria queries,
DTO mapping, Bean Validation, global exception handling, JUnit 5, Mockito and MockMvc.
