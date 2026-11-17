# PostgreSQL

Primary relational database. One server, three schemas, one owner per schema.

| Schema       | Owner    | Tables                                                                                           |
| ------------ | -------- | ------------------------------------------------------------------------------------------------ |
| `identity`   | Node API | users, credentials, refresh_tokens, email_tokens, profiles, settings                             |
| `engagement` | Node API | notifications, device_tokens, reports, activity_events                                           |
| `jobs`       | Java     | companies, recruiters, jobs, job_skills, applications, application_notes, saved_jobs, interviews |

**Status:** Phase 2 implemented.

## Files

| File                            | Purpose                                                                          |
| ------------------------------- | -------------------------------------------------------------------------------- |
| `migrations/V1__identity.sql`   | User, credential, token, profile and settings tables                             |
| `migrations/V2__engagement.sql` | Notifications, devices, reports and activity events                              |
| `migrations/V3__jobs.sql`       | Companies, recruiters, jobs, skills, applications, notes, saved jobs, interviews |
| `seed/01_demo_data.sql`         | Demo users, jobs, applications, notifications; safe to re-run                    |
| `setup.mjs`                     | Creates the database if needed, applies pending migrations and seed data         |
| `verify.mjs`                    | Proves tables, keys, indexes, seed data and constraints really exist             |

## Commands (from the repository root)

```bash
npm run db:setup          # apply migrations + seed
npm run db:setup:fresh    # dev only: drop the three schemas and rebuild
npm run db:verify         # run real assertions against the database
```

## Connection settings

The scripts read environment variables in this order:

1. `DATABASE_URL` - a full connection string. Use it for a native PostgreSQL server, e.g.
   `DATABASE_URL=postgresql://ruchitha@localhost:5432/careerconnect npm run db:setup`
2. `POSTGRES_HOST`, `POSTGRES_PORT`, `POSTGRES_DB`, `POSTGRES_USER`, `POSTGRES_PASSWORD` -
   used by Docker Compose (host port `5433` by default).

## How migrations are tracked

`public._migrations` stores the version, filename, checksum and application time of each
migration. A migration is applied once. If an already-applied file changes, setup fails and
asks for a new version instead of silently changing production data.

## Why schema-per-domain

- Clear ownership avoids two services writing the same table.
- Cross-domain reads go through APIs, which keeps services decoupled.
- Local development still needs only one Postgres container.

## Conventions

- `snake_case` tables and columns.
- UUID primary keys (`gen_random_uuid()`).
- `created_at` / `updated_at` on mutable tables.
- Foreign keys with explicit `ON DELETE` behaviour.
- Check constraints for role, status, enum-like values and salary ranges.
- Indexes on foreign keys and on job search columns (title, location, salary, posted_at).
- No cross-schema foreign keys: user IDs are plain UUIDs and ownership is checked in APIs.
