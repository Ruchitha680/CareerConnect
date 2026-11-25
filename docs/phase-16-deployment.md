# Phase 16 — Deployment and documentation

## What we built

- `render.yaml`: a Render Blueprint that describes one PostgreSQL database and five services:
  `careerconnect-db-setup`, `careerconnect-node-api`, `careerconnect-java-jobs`,
  `careerconnect-python-ai` and `careerconnect-web`.
- `scripts/check-deploy-config.mjs`: a local check that catches missing Blueprint resources,
  Dockerfile references, health checks, SPA rewrite and secret prompts.
- `docs/api-reference.md`: REST and GraphQL reference with auth and error-shape notes.
- `docs/resume-description.md`: ready-to-paste resume bullets and a short project summary.
- This note: deployment steps, environment guide and interview Q&A.

## Why this phase matters

The code is only useful when another person can run it. Phase 16 turns the local Docker stack
from Phase 15 into a repeatable hosted deployment and gives reviewers one place to learn the
public API, the environment variables and the talking points.

## Technology choices

| Choice                      | Reason                                                                        |
| --------------------------- | ----------------------------------------------------------------------------- |
| Render Blueprint            | Infrastructure as code; the whole stack is created from one reviewed file     |
| Docker runtime for services | Reuses the exact Dockerfiles that CI already builds in Phase 15               |
| Static runtime for web      | Vite output is static; no Nginx container is needed on Render                 |
| Render PostgreSQL           | Managed Postgres with automatic `fromDatabase` environment wiring             |
| External MongoDB URI        | Render Blueprint has no managed MongoDB service; apps already read a URI      |
| Cron for database setup     | Runs migrations/seed once manually and then nightly on a predictable schedule |

## How the deployment works

```mermaid
flowchart LR
  browser --> web[careerconnect-web\nstatic site]
  web --> node[careerconnect-node-api\n:4000]
  web --> java[careerconnect-java-jobs\n:8081]
  node --> java
  node --> py[careerconnect-python-ai\n:8000]
  node --> pg[(careerconnect-postgres)]
  java --> pg
  py --> mongo[(external MongoDB URI)]
  setup[careerconnect-db-setup\ncron] --> pg
```

- Service names become internal Render hostnames, so Node can call
  `http://careerconnect-java-jobs:8081` and `http://careerconnect-python-ai:8000`.
- Node signs access tokens with RS256 and publishes JWKS at `/.well-known/jwks.json`.
  Java and Python read that URL with internal service hostnames.
- The Node service has a 1 GB disk mounted at `/app/services/node-api/secrets` so generated
  signing keys survive ordinary redeploys.
- Web is built with `npm ci && npm run web:build` and published from `apps/web/dist`.
  A rewrite sends all SPA routes to `/index.html`.

## Deploy steps

1. Push the branch containing `render.yaml` to the connected GitHub repository.
2. In Render, choose **New → Blueprint** and select that repository and branch.
3. Fill the prompted values. Use temporary valid URLs if the service URLs do not exist yet:
   - `WEB_ORIGIN` (Node): final web site URL, e.g. `https://careerconnect-web.onrender.com`.
   - `JAVA_DB_URL`: `jdbc:postgresql://<host>:<port>/<database>?currentSchema=jobs`.
   - `CORS_ALLOWED_ORIGINS`: final web site URL.
   - `MONGODB_URI`: external MongoDB connection string.
   - `WEB_ORIGIN` (Python): final web site URL.
   - `VITE_API_URL`: final Node service URL.
   - `VITE_JAVA_URL`: final Java service URL.
4. Apply the Blueprint and wait for all services to become live.
5. Open `careerconnect-db-setup` in the Render dashboard and trigger the cron once manually.
   It runs `node database/postgres/setup.mjs`, which creates `identity`, `engagement` and `jobs`
   schemas plus demo data. It also runs nightly at 03:00 UTC.
6. Check `GET /health` on Node, `GET /v3/api-docs` on Java and `GET /health` on Python, or run
   `npm run deploy:smoke` with the four `SMOKE_*` URLs from Phase 17.
7. Update the prompted URL values with the real Render URLs and redeploy web if they changed.
8. Register a user, log in, search jobs, save a job and submit a resume to confirm the flows.

The cron uses Render's `starter` cron plan because the Blueprint schema does not offer a free
cron plan. Delete it after the first manual run if you do not want nightly setup runs.

## Environment guide

| Variable                      | Service(s)      | Meaning                                                |
| ----------------------------- | --------------- | ------------------------------------------------------ |
| `DB_URL` / `DATABASE_URL`     | Node, db setup  | Postgres connection string supplied by `fromDatabase`  |
| `JAVA_DB_URL`                 | Java            | JDBC URL with `?currentSchema=jobs`; supplied manually |
| `DB_USER` / `DB_PASSWORD`     | Java            | Supplied from the Render database                      |
| `MONGODB_URI`                 | Python          | External MongoDB connection string; supplied manually  |
| `WEB_ORIGIN`                  | Node, Python    | Exact web origin for CORS; include `https://`          |
| `CORS_ALLOWED_ORIGINS`        | Java            | Exact web origin for Spring CORS                       |
| `JAVA_SERVICE_URL`            | Node            | Internal Java service URL                              |
| `AI_SERVICE_URL`              | Node            | Internal Python service URL                            |
| `JWKS_URI` / `JWKS_URL`       | Java, Python    | Internal Node JWKS URL                                 |
| `JWT_ISSUER` / `JWT_AUDIENCE` | All APIs        | Must match across Node, Java and Python                |
| `VITE_API_URL`                | Web build       | Public Node API URL baked into the static bundle       |
| `VITE_JAVA_URL`               | Web build       | Public Java service URL baked into the static bundle   |
| `PORT`                        | Docker services | Must match the exposed container port                  |

Secrets are either `sync: false` prompts or `fromDatabase` references. No secret value is stored
in `render.yaml`. Local defaults remain in `.env.example`.

## Operational notes

- Free web services sleep when idle; the first request after inactivity can be slow.
- Python uploads are written to `/app/uploads` inside the container. They survive a request but
  not a redeploy; attach a disk or object storage before using this as a production file store.
- If signing keys are regenerated, restart Java and Python so their JWKS caches refresh.
- `npm run deploy:check` verifies the Blueprint shape locally; `npm run check` also checks
  formatting, structure, types and the no-Amazon-services rule.

## Interview Q&A

**Q: Why use a Blueprint instead of clicking through the dashboard?**
A: The infrastructure becomes reviewable code. A new teammate can recreate the same services,
env wiring and health checks from one file.

**Q: Why are Node/Java/Python Docker services but web static?**
A: Node and Python already have Phase 15 Dockerfiles, and Java has no native Render runtime.
The web app is only built Vite output, so a static site is cheaper and simpler.

**Q: How do services talk to each other?**
A: Render gives each service an internal hostname based on its Blueprint name. Node calls Java
and Python by those names; Java and Python fetch Node's JWKS by the Node service name.

**Q: How does the database schema get created?**
A: The setup cron runs the same migration/seed script used by local Docker Compose. It is
manually triggered once after the database exists and also runs nightly.

**Q: Where do JWT keys live?**
A: Node writes them to a mounted disk so restarts do not invalidate every token. Java and Python
only read the public JWKS endpoint.

**Q: Why is MongoDB not in `render.yaml`?**
A: Render's Blueprint schema manages PostgreSQL, not MongoDB. The Python app already accepts
`MONGODB_URI`, so any hosted MongoDB can be supplied as a secret prompt.

**Q: What does `deploy:check` actually catch?**
A: Missing service names, missing Dockerfile paths, missing health checks, missing SPA rewrite,
missing database references and missing secret prompts. CI runs it with the repository checks.

**Q: What would you improve for real production?**
A: Add a managed MongoDB and file storage, attach a disk to Python, use paid always-on services,
and add custom domains/TLS. Phase 17 adds the automated smoke runner.
