# PostgreSQL

Primary relational database. One server, three schemas, one owner per schema.

| Schema       | Owner    | Tables                                                                               |
| ------------ | -------- | ------------------------------------------------------------------------------------ |
| `identity`   | Node API | users, credentials, refresh_tokens, email_tokens, profiles, settings                 |
| `engagement` | Node API | notifications, device_tokens, reports, activity_events                               |
| `jobs`       | Java     | companies, recruiters, jobs, job_skills, applications, notes, interviews, saved_jobs |

**Phase:** 2 (schemas, migrations, seed, ERD)

## Why schema-per-domain

- Clear ownership avoids two services writing the same table.
- Cross-domain reads go through APIs, which keeps services decoupled.
- Local development still needs only one Postgres container.

## Migrations

- `jobs` schema: Flyway, owned by the Java service (`services/java-job-service/src/main/resources/db/migration`).
- `identity` and `engagement`: Knex migrations owned by the Node API.
- `seed/` contains demo data used by local development only.

## Conventions

- `snake_case` tables and columns.
- UUID primary keys (`gen_random_uuid()`).
- `created_at` / `updated_at` timestamps on every mutable table.
- Foreign keys with explicit `ON DELETE` behaviour.
- Indexes on every foreign key and on job search columns (title, location, salary, posted_at).
