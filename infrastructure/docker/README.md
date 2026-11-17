# Docker

Local infrastructure for databases and mail. Application containers are added in Phase 15.

## Services and ports

| Service  | Host port | In-container | Purpose                            |
| -------- | --------- | ------------ | ---------------------------------- |
| postgres | 5433      | 5432         | careerconnect database (3 schemas) |
| mongo    | 27018     | 27017        | AI/resume history                  |
| mysql    | 3307      | 3306         | learning module only               |
| mailpit  | 8025/1025 | 8025/1025    | local email inbox + SMTP           |

Ports are remapped because PostgreSQL and MongoDB may already run natively on 5432/27017.

## Commands (from the repository root)

```bash
npm run db:config   # validate compose file (works without the Docker daemon)
npm run db:up       # start containers (Docker Desktop must be running)
npm run db:down     # stop containers, keep volumes
```

Composite host/port values used by services live in `../../.env.example`.

## Rules

- No cloud-hosted infrastructure is required for local development.
- Volumes keep data between restarts; `docker compose down -v` resets everything.
- Every service has a healthcheck so dependent services can wait for readiness.
- No credentials are hardcoded for production; compose defaults are development-only.
