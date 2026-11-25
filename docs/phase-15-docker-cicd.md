# Phase 15 - Docker and CI/CD

Phase 15 turns the local setup into one Docker stack and makes CI build every application
image from a clean checkout. No cloud account or paid service is needed.

## What was built

- Four application images:
  - `services/node-api/Dockerfile` - Node 22 multi-stage build, non-root runtime.
  - `services/java-job-service/Dockerfile` - Maven build, small JRE runtime, non-root.
  - `services/python-ai-service/Dockerfile` - Python 3.12, pinned requirements, non-root.
  - `apps/web/Dockerfile` + `apps/web/nginx.conf` - Vite production build served by Nginx with
    SPA fallback.
- Full compose stack in `infrastructure/docker/docker-compose.yml`: databases, Mailpit,
  `db-setup`, Node API, Java service, Python AI service and web app.
- `database/postgres/Dockerfile` and a one-shot `db-setup` service apply migrations and seed
  data before the APIs start.
- Root commands: `stack:up`, `stack:down`, `stack:logs` and `images:build`.
- A `docker-build` CI job that runs `npm run images:build`.
- A root `.dockerignore` so local dependencies and secrets never enter the build context.

## Why this design

Docker gives every service the same runtime on a laptop and in CI. Multi-stage builds keep the
final images small: compilers and dev dependencies stay in build stages, while runtime stages
contain only what the process needs. Every runtime user is non-root.

The `db-setup` service is important. PostgreSQL migrations are tracked in `public._migrations`,
so running the existing `npm run db:setup` is safer than mounting raw SQL into the database
init folder. The APIs wait for `db-setup` to finish before they start.

## How it works

```text
docker compose up --build
  -> postgres/mongo/mysql/mailpit become healthy
  -> db-setup applies PostgreSQL migrations and seed, then exits
  -> node-api starts and generates JWT keys into a named volume
  -> java-job-service and python-ai-service start after node-api is healthy
  -> web build bakes browser API URLs and serves the React bundle

CI checkout -> docker build x4 -> images build with no local state
```

Inside the Docker network, services call each other by name (`postgres`, `node-api`,
`java-job-service`, `python-ai-service`). The browser still uses `localhost` ports from the host.

## Ports

| Service           | Host port                  | Purpose                    |
| ----------------- | -------------------------- | -------------------------- |
| web               | `${WEB_PORT:-8080}`        | React app via Nginx        |
| node-api          | `${NODE_API_PORT:-4000}`   | REST, GraphQL, JWKS        |
| java-job-service  | `${JAVA_PORT:-8081}`       | Jobs and recruiter APIs    |
| python-ai-service | `${AI_PORT:-8000}`         | Resume and interview APIs  |
| postgres          | `${POSTGRES_PORT:-5433}`   | Identity, engagement, jobs |
| mongo             | `${MONGO_PORT:-27018}`     | AI history                 |
| mysql             | `${MYSQL_PORT:-3307}`      | Learning module            |
| mailpit           | `${MAILPIT_UI_PORT:-8025}` | Local email inbox          |

`STACK_WEB_ORIGIN` must match the browser address; the compose default is
`http://localhost:8080`. `STACK_API_URL` and `STACK_JAVA_URL` are baked into the web bundle for
browser use. `NODE_ENV` defaults to `development` in compose so local HTTP refresh cookies work.
HTTPS and production cookie settings belong to the deployment phase.

## Commands

```bash
npm run db:config     # validate compose without starting Docker
npm run stack:up      # build and start the full stack
npm run stack:logs    # follow all service logs
npm run stack:down    # stop containers, keep volumes
npm run images:build  # build all four images exactly as CI does
```

## Verification

```bash
npm run db:config
npm run check
npm run test:all
```

Image builds are verified by the `docker-build` job in `.github/workflows/ci.yml`. Local image
builds need a running Docker daemon; compose config validation does not.

## Interview Q&A

**Why multi-stage builds?** They keep build tools out of the final image, which reduces size and
attack surface. Each stage has one job.

**Why call services by container name instead of localhost?** `localhost` inside a container
means that container, not the host. Docker's internal DNS resolves service names to the right
containers.

**Why does the web app still use localhost URLs?** Those URLs are compiled into browser code. The
browser runs on the host, so it reaches the published host ports, not the internal Docker network.

**Why build images in CI if compose builds them too?** Building from a clean checkout proves the
Dockerfiles do not depend on untracked local files. It catches missing copies and broken scripts
before deployment.
