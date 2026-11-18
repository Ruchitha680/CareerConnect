# Decision records

Short records of choices that are expensive to reverse. Format: decision, why, trade-off.

## D1 - Monorepo with npm workspaces

**Decision:** Keep web, mobile, services, shared types, databases and infrastructure in one
repository, using npm workspaces for TypeScript packages.

**Why:** One clone, one set of checks, atomic changes across contracts, easy code review for
interviewers. npm workspaces need no extra tooling on this machine.

**Trade-off:** CI must scope jobs per package; repository grows over time.

## D2 - Three services, split by strength

**Decision:** Node for identity/platform/GraphQL, Java for the job domain, Python for AI.

**Why:** Each required stack does meaningful work instead of ceremonial wrappers.

**Trade-off:** More moving parts than a monolith; solved with clear contracts and Docker Compose.

## D3 - Node API is the identity provider

**Decision:** Node issues RS256 access tokens and publishes JWKS; Java and Python validate them.

**Why:** One credential store, no shared signing secret, and Spring Security demonstrates real
resource-server configuration rather than a toy filter.

**Trade-off:** Node becomes critical for login; documented as a failure mode.

## D4 - PostgreSQL schema per domain

**Decision:** One PostgreSQL server, separate `identity`, `engagement` and `jobs` schemas with
different owners.

**Why:** Strong ownership without running three database servers locally; cross-domain reads go
through APIs.

**Trade-off:** Cross-domain reports need API calls or a read model later.

## D5 - MongoDB for AI history

**Decision:** Store resume analyses and interview sessions in MongoDB.

**Why:** Document-shaped output, fast-changing prompt/score structure, no migration churn.

**Trade-off:** No relational guarantees; user references are validated in code.

## D6 - MySQL only for the learning module

**Decision:** Ship a small interview-question-bank module on MySQL instead of duplicating core data.

**Why:** Demonstrates a second engine and dialect with real queries, without creating two sources
of truth.

**Trade-off:** One more container to run.

## D7 - Local-first external services

**Decision:** Firebase (Auth/Storage/FCM/Firestore) and the AI provider are optional adapters.
Defaults are local storage, deterministic rule-based AI and emulator/offline behaviour.

**Why:** The project must run and be testable with no accounts or keys. Real providers switch on
through environment variables only.

**Trade-off:** Offline AI is less creative than a large model; clearly labelled as such.

## D8 - REST first, GraphQL for dashboard aggregation

**Decision:** REST for writes, uploads and job search; GraphQL for dashboard/profile aggregation.

**Why:** Both patterns are demonstrated where they are genuinely better; clients get typed
aggregate reads without turning every operation into GraphQL.

**Trade-off:** Two API styles to document and test.

## D9 - Maven wrapper over global Maven

**Decision:** Commit `mvnw` and `.mvn/wrapper` with the Java service.

**Why:** Builds work on any machine with a JDK, including CI, without a global Maven install.

**Trade-off:** First build downloads Maven once.

## D10 - Java tests now, Testcontainers in Phase 14

**Decision:** Phase 3 uses JUnit 5, Mockito and MockMvc, plus a manual smoke run against real
PostgreSQL. Testcontainers is planned for the Phase 14 hardening pass.

**Why:** Per-phase tests stay fast and need no Docker daemon; the live smoke run still proves
the schema mapping works against the real database.

**Trade-off:** Repository query derivation is not covered by an automated database test until
Phase 14.

## D11 - Strict TypeScript and a shared types package

**Decision:** `strict`, `noUncheckedIndexedAccess` and shared domain enums in
`@careerconnect/shared-types`.

**Why:** Client and server cannot drift on statuses or role names; refactors fail at compile time.

**Trade-off:** Slightly more ceremony when adding a new status.

## D12 - No Amazon-hosted services; deploy on Render

**Decision:** Containers and managed databases run on Render. Local development uses Docker Compose.

**Why:** Hard project rule. Render supports Docker, managed Postgres and environment variables
without vendor lock-in.

**Trade-off:** Cold starts on free tiers; documented in Phase 16.

## D13 - Hibernate validates, migrations own the schema

**Decision:** The Java service uses `spring.jpa.hibernate.ddl-auto=validate`; SQL migrations in
`database/postgres/migrations` own table creation.

**Why:** One owner for schema changes. Startup fails loudly if entities drift from the real
schema instead of silently creating tables.

**Trade-off:** Changing a field requires editing both the entity and a migration in the same phase.
