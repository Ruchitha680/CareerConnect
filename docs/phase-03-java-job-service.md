# Phase 3: Java job service

Phase 3 turns the `jobs` tables from Phase 2 into a real Spring Boot REST service.
The service can create companies and recruiters, post jobs, search jobs, apply to jobs,
update application status, add notes, schedule interviews and save jobs.

## What we built

- `pom.xml` with Spring Boot 3.3, Java 17, Web, Data JPA, Validation, Security,
  PostgreSQL driver, springdoc-openapi, JUnit 5, Mockito and MockMvc.
- Maven wrapper (`mvnw`) so nobody needs a global Maven install.
- JPA entities that match `jobs.*` tables exactly: `Company`, `Recruiter`, `Job`,
  `Application`, `ApplicationNote`, `SavedJob`, `Interview` and the status enums.
- Repositories, including a criteria `Specification` for dynamic job search.
- Request/response records with Bean Validation.
- A `DomainMapper` that converts entities to DTOs and copies lazy collections before
  JSON serialization.
- Service interfaces and implementations: company, recruiter, job, application and interview.
- REST controllers for all of those services.
- `GlobalExceptionHandler` for consistent `400`, `404`, `409` and `500` JSON errors.
- Swagger UI at `/swagger-ui.html`.
- 22 tests: Mockito service tests and MockMvc controller tests.

## Why Java for this part

The job domain has many relationships and rules: one job has one company and recruiter,
many skills, many applications; one application has notes and interviews. Java + Spring Data
JPA makes those relationships explicit and checked at compile time. The database still owns
migrations; Java only maps to them.

## How the pieces talk

```text
Browser / mobile
  -> JSON over HTTP :8081
  -> Controller (reads/validates request)
  -> Service interface (business rules + transaction)
  -> Repository (Spring Data JPA)
  -> Hibernate
  -> PostgreSQL jobs schema
  -> DTO mapper
  -> JSON response
```

Controllers stay thin. Services hold rules such as "only a published job can be applied to"
and "a recruiter must belong to the selected company". Repositories only query data.
This keeps each layer easy to test.

## Search

`GET /api/jobs` builds a JPA `Specification` from the query parameters. Each supplied filter
adds one predicate. Only `PUBLISHED` jobs are returned. Pagination and sorting come from
Spring Data's `Pageable`.

Example:

```text
GET /api/jobs?query=java&location=bengaluru&workMode=REMOTE&skills=Java&skills=SQL&page=0&size=2
```

## Application flow

1. `POST /api/applications` checks that the job is `PUBLISHED` and that the seeker has not
   already applied.
2. `PATCH /api/applications/{id}/status` moves the application through
   `APPLIED -> ASSESSMENT -> INTERVIEW -> SELECTED/REJECTED`.
3. `POST /api/applications/{id}/notes` stores recruiter or seeker notes.
4. `POST /api/interviews` schedules an interview against an existing application.

## Database rule

`spring.jpa.hibernate.ddl-auto=validate` means Hibernate checks that the entities match the
tables but never changes the schema. This avoids two owners for migrations. If a column is
renamed, startup fails instead of silently creating a different table.

## Verification

```bash
cd services/java-job-service
./mvnw -q test
```

Result: 22 tests, 0 failures, 0 errors.

Live check against the seeded database:

```bash
JAVA_DB_URL='jdbc:postgresql://localhost:5432/careerconnect?currentSchema=jobs' \
DB_USER=ruchitha \
DB_PASSWORD='' \
./mvnw spring-boot:run

curl 'http://localhost:8081/api/jobs?query=java&size=2'
curl 'http://localhost:8081/swagger-ui.html'
```

The job search returned the seeded `Java Developer` job with its company, recruiter, salary,
status and skills. The seeker endpoints returned 5 applications and 1 interview, an unknown job
id returned `404`, and Swagger UI redirected successfully to the documented interface.

## Simple summary

Phase 3 is the first real Java backend. It reads and writes the same tables that Phase 2
created, exposes clean REST endpoints, validates input, returns predictable errors and has
automated tests. Authentication is intentionally still open for local work; Phase 5 will add
JWT validation and roles without changing the service structure.

## Interview Q&A

**1. Why not let Hibernate create tables?**
Migrations are the single source of truth. `validate` catches mismatches early and prevents
accidental schema changes in deployment.

**2. Entity or DTO in the controller?**
DTOs. Entities express database state and relationships; DTOs express the API contract and
avoid leaking internals or lazy proxies to JSON.

**3. What does `@Transactional(readOnly = true)` do?**
It opens a transaction for a read operation, improves hints and keeps lazy relationships
available while mapping entities to DTOs.

**4. Why did job search use a `Specification`?**
Filters are optional and combined differently per request. Criteria predicates build only the
parts the caller supplied.

**5. Why copy skills in the mapper?**
The `job_skills` collection is lazy. Copying it into a plain `LinkedHashSet` inside the
transaction prevents `LazyInitializationException` when Jackson writes JSON later.

**6. What is the difference between `404`, `409` and `400` here?**
`404` means a referenced record does not exist, `409` means a duplicate or data conflict,
and `400` means the request itself is invalid.

**7. Why use service interfaces?**
Controllers depend on behaviour, not implementation classes. It also makes Mockito tests
simple and keeps a place for future decorators such as authorization or caching.

**8. What did MockMvc test?**
HTTP routing, JSON binding, validation and status codes without starting a real port. The
service unit tests covered business rules with mocked repositories.
