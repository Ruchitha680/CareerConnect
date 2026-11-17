# Phase 1 - Foundation

## 1. What we built

The skeleton of a production-style monorepo:

- Architecture, technology rationale, decision records and a 16-phase roadmap.
- Folder contracts for every app, service and database.
- Root tooling: npm workspaces, strict TypeScript, Prettier, environment template.
- A shared types package with the domain enums used across clients and services.
- Docker Compose for PostgreSQL, MongoDB, MySQL and a local mail inbox.
- A real CI workflow that runs repository checks and validates compose.
- Two repository checks as code: required structure and the no-Amazon-services rule.

There is **no business logic yet** - that is intentional. Phase 1 removes setup ambiguity so
Phase 2 can focus purely on the database.

## 2. Why this order

Every later phase depends on decisions made here:

- Service boundaries decide where code lives.
- Data ownership decides which database and schema each table belongs to.
- The auth design decides what tokens look like before any route is written.
- Tooling decides what "done" means before the first feature is coded.

Skipping this step causes rework: for example, adding a second service after writing all
endpoints, or changing token format after the frontend stores it.

## 3. Technology used here

| Tool           | Role in this phase                                         |
| -------------- | ---------------------------------------------------------- |
| npm workspaces | One install and one script surface for TypeScript packages |
| TypeScript     | Compile-checked shared contracts                           |
| Prettier       | Consistent formatting, enforced in CI                      |
| Node scripts   | Repository checks that any developer and CI can run        |
| Docker Compose | Local database and mail infrastructure                     |
| GitHub Actions | Automated checks on push and pull request                  |

## 4. How the pieces work

### 4.1 Monorepo and workspaces

`package.json` declares `packages/*` as workspaces. npm links local packages into
`node_modules`, so `@careerconnect/shared-types` can be imported by any workspace without
publishing it. Apps and services are added to the workspace list in the phase that creates
their `package.json`.

### 4.2 Shared types

`packages/shared-types/src/index.ts` exports constant arrays and derived union types:

```ts
export const ROLES = ["JOB_SEEKER", "RECRUITER", "ADMIN"] as const;
export type Role = (typeof ROLES)[number];
```

The `as const` makes the array readonly with literal types, and `(typeof ROLES)[number]`
turns it into `"JOB_SEEKER" | "RECRUITER" | "ADMIN"`. Typo-safe at compile time and the same
values are used by HTTP and GraphQL layers.

### 4.3 Structure check

`scripts/check-structure.mjs` holds a list of required paths. It resolves them from the
repository root and exits with status 1 if any are missing. This turns the project layout
into an executable rule, so deleting or moving a required folder fails CI immediately.

### 4.4 Cloud rule check

`scripts/check-no-aws.mjs` walks the repository (skipping dependencies and build output),
reads text files and searches for Amazon-hosted service identifiers and credential variable
names. Any match fails the check. The script skips itself so its own pattern list is not
flagged.

### 4.5 Environment template

`.env.example` documents every variable the system will use, grouped by area, with safe
development defaults that match `docker-compose.yml`. Real values go into `.env`, which is
ignored by git. This is the twelve-factor pattern: configuration lives in the environment,
not in code.

### 4.6 Compose file

Four services, each with a healthcheck and a named volume:

- PostgreSQL 18 on host port 5433 (ready for the three schemas in Phase 2).
- MongoDB 8 on host port 27018.
- MySQL 8.4 on host port 3307 (learning module only).
- Mailpit for local email on 8025 with SMTP on 1025.

Ports are remapped because PostgreSQL and MongoDB already run natively on this machine.
Healthchecks let later app containers wait for readiness instead of retrying blindly.

### 4.7 CI

`.github/workflows/ci.yml` runs on pushes and pull requests to `main`:

1. Install dependencies with `npm ci`.
2. Typecheck shared types.
3. Run structure and cloud-rule checks.
4. Check formatting.
5. Validate the compose file.

Service test jobs are added in the phase that introduces each service, so CI never runs
placeholder steps that pretend to test something.

## 5. File tour

| Path                          | Purpose                                                                 |
| ----------------------------- | ----------------------------------------------------------------------- |
| `README.md`                   | Product summary, architecture, quick start, documentation index         |
| `CONTRIBUTING.md`             | Working mode, branch and commit rules, definition of done               |
| `package.json`                | Workspace config, checks, database scripts                              |
| `tsconfig.base.json`          | Strict TypeScript baseline for all packages                             |
| `.env.example`                | Documented configuration with safe defaults                             |
| `.github/workflows/ci.yml`    | Automated repository checks                                             |
| `scripts/check-structure.mjs` | Required layout validation                                              |
| `scripts/check-no-aws.mjs`    | Enforces the no-Amazon-hosted-services rule                             |
| `packages/shared-types/`      | Shared roles, statuses, pagination and error shape                      |
| `apps/*/README.md`            | Contract for each client: stack, screens, ports, phase                  |
| `services/*/README.md`        | Contract for each backend: responsibilities, layout, APIs               |
| `database/*/README.md`        | Ownership, tables, indexes and migration rules                          |
| `infrastructure/docker/`      | Compose file and operating notes                                        |
| `docs/`                       | Architecture, choices, decisions, workflow, roadmap, testing, this note |

## 6. How to verify

```bash
npm install
npm run typecheck        # shared types compile
npm run check:structure  # required paths exist
npm run check:no-aws     # project rule holds
npm run format:check     # formatting consistent
npm run db:config        # compose file is valid
```

Expected results: every command exits with status 0. `db:up` additionally needs Docker
Desktop running; `db:config` works without the daemon.

## 7. Concepts to be able to explain

| Concept              | One-line explanation                                                                         |
| -------------------- | -------------------------------------------------------------------------------------------- |
| Monorepo             | Many deployable units in one repository, with shared tooling and atomic changes              |
| Workspace            | A local package npm links into the root `node_modules` so imports resolve without publishing |
| Service boundary     | The line that says which service may write which data                                        |
| Schema ownership     | One writer per schema; other services read through APIs                                      |
| BFF                  | Backend for frontend: the GraphQL layer that aggregates data for screens                     |
| JWKS                 | Public-key endpoint that lets other services verify tokens without the signing secret        |
| Local-first adapter  | A development implementation selected by configuration, replaced by a cloud provider later   |
| Twelve-factor config | Configuration supplied by environment variables, not hardcoded                               |
| Healthcheck          | A container-level probe that reports readiness to the platform                               |

## 8. Interview questions

**Why a monorepo rather than separate repositories?**
Shared contracts and atomic changes. A status enum change updates client, server and tests in
one pull request. The trade-off is that CI must scope jobs per package.

**Why three services?**
Each required stack does real work: Java for the relational job domain and Spring Security,
Node for identity and GraphQL aggregation, Python for ML. A single process would force at least
one stack into a token role.

**Why is Node the identity provider instead of Spring Boot?**
Identity is a small, shared concern that all clients touch; Node is the natural API edge for
clients. RS256 with JWKS means Java and Python only hold public keys, which is safer than
sharing a signing secret.

**How does Spring Security still matter if Node issues tokens?**
Spring Security configures the service as an OAuth2 resource server: it validates signatures,
issuer, audience and expiry, maps role claims to authorities and enforces method-level rules.
That is real authorization, not a pass-through.

**Why keep REST when GraphQL exists?**
File upload, job search pagination and writes have better semantics and tooling in REST,
including OpenAPI documentation. GraphQL earns its place on aggregated dashboard reads.

**Why store AI results in MongoDB?**
The output shape changes as prompts and rubrics evolve. Documents avoid migrations for every
experiment. Relational data stays in PostgreSQL where constraints matter.

**How can the app run without Firebase or an AI key?**
Both integrations sit behind interfaces. The default adapters are local storage and a
deterministic scoring engine. Setting environment variables switches to Firebase or a live
model without code changes, and tests always use the offline path.

**What makes this repository check trustworthy?**
The checks are executable rules, not prose. CI runs the same commands a developer runs
locally, so a missing folder or a forbidden service reference fails the build.

## 9. Intentionally not built yet

No tables, endpoints, UI screens, auth flows or AI logic. Those arrive in Phases 2-9, each
with tests and a teaching note. Building them now would mean writing them twice.

## 10. Next phase

**Phase 2 - Database design:** PostgreSQL schemas (`identity`, `engagement`, `jobs`) with
migrations and indexes, MongoDB collections, the MySQL learning schema, seed data, and ER
diagrams, all verified with real queries.
