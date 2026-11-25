# Docker

Local application stack and infrastructure for CareerConnect. Phase 15 adds the four
application containers to the database-only compose file.

## Services and ports

| Service           | Host port | In-container | Purpose                            |
| ----------------- | --------- | ------------ | ---------------------------------- |
| web               | 8080      | 80           | React app served by Nginx          |
| node-api          | 4000      | 4000         | REST, GraphQL and JWKS             |
| java-job-service  | 8081      | 8081         | Jobs and recruiter APIs            |
| python-ai-service | 8000      | 8000         | Resume and interview APIs          |
| postgres          | 5433      | 5432         | careerconnect database (3 schemas) |
| mongo             | 27018     | 27017        | AI/resume history                  |
| mysql             | 3307      | 3306         | learning module only               |
| mailpit           | 8025/1025 | 8025/1025    | local email inbox + SMTP           |

Host ports can be overridden with the variables shown in `docker-compose.yml`. Ports are
remapped because PostgreSQL and MongoDB may already run natively on 5432/27017.

## Commands (from the repository root)

```bash
npm run db:config     # validate compose file (works without the Docker daemon)
npm run stack:up      # build and start the full stack
npm run stack:logs    # follow logs
npm run stack:down    # stop containers, keep volumes
npm run images:build  # build all four images as CI does
npm run db:verify     # verify PostgreSQL schemas from the host
```

Use `docker compose -f infrastructure/docker/docker-compose.yml down -v` to reset all volumes.
Composite host/port values used by services live in `../../.env.example`.

## Rules

- No cloud-hosted infrastructure is required for local development.
- Volumes keep data between restarts; JWT keys and uploaded PDFs have their own volumes.
- `db-setup` applies PostgreSQL migrations and demo data before any API starts.
- Inside the network services use container names; the browser uses published localhost ports.
- Every runtime container runs as a non-root user.
- No credentials are hardcoded for production; compose defaults are development-only.
