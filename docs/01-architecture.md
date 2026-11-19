# Architecture

## 1. Goals

CareerConnect is one product built from services that each have a clear owner. The design
optimises for four things:

1. **Real behaviour** - every feature runs against real databases and real APIs.
2. **Clear ownership** - one service writes each table; nobody reaches into another service's data.
3. **Explainability** - every boundary has a reason that can be defended in an interview.
4. **Local-first development** - the full system runs without paid cloud accounts.

## 2. System context

```mermaid
flowchart LR
  subgraph clients [Clients]
    web[React web]
    rn[React Native / Expo]
    fl[Flutter demo]
  end
  subgraph services [Services]
    node[Node API :4000<br/>identity, profiles, tracker,<br/>notifications, GraphQL BFF]
    java[Java job service :8081<br/>jobs, applications, interviews]
    py[Python AI service :8000<br/>resume, interview prep]
  end
  subgraph data [Data]
    pg[(PostgreSQL 18<br/>identity / engagement / jobs)]
    mongo[(MongoDB 8<br/>AI history)]
    mysql[(MySQL 8.4<br/>learning module)]
    fb[[Firebase emulators<br/>optional]]
  end
  web --> node
  web --> java
  rn --> node
  rn --> java
  fl --> java
  node --> pg
  node --> mysql
  node --> py
  node --> java
  java --> pg
  py --> mongo
  node -. optional .-> fb
  py -. optional .-> fb
```

## 3. Service responsibilities

| Service                    | Owns                                                                                                            | Does not own                                            | Phase          |
| -------------------------- | --------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------- | -------------- |
| Node API (`4000`)          | Identity, tokens, profiles, saved-job links, tracker notes/history, notifications, GraphQL BFF, learning module | Job records, application status transitions, AI scoring | 4, 5, 7, 8, 13 |
| Java job service (`8081`)  | Companies, recruiters, jobs, skills, applications, statuses, interviews, saved jobs                             | Passwords, tokens, AI content                           | 3, 5           |
| Python AI service (`8000`) | Resume extraction/scoring, interview generation/evaluation, AI history in MongoDB                               | Platform authentication, job records                    | 9              |

Why three services instead of one process: the brief asks to demonstrate Java/Spring,
Node/TypeScript and Python/ML meaningfully. Splitting by the strengths of each stack keeps
the code honest - the AI logic is not written in Java just to fit a monolith, and the job
domain gets real JPA relationships. Spring Security starts with a permissive local CORS setup
in Phase 3 and becomes real JWT/RBAC enforcement in Phase 5.

## 4. Data ownership

| Store      | Schema / database        | Owner  | Main tables or collections                                                                       |
| ---------- | ------------------------ | ------ | ------------------------------------------------------------------------------------------------ |
| PostgreSQL | `identity`               | Node   | users, credentials, refresh_tokens, email_tokens, profiles, settings                             |
| PostgreSQL | `engagement`             | Node   | notifications, device_tokens, reports, activity_events                                           |
| PostgreSQL | `jobs`                   | Java   | companies, recruiters, jobs, job_skills, applications, application_notes, interviews, saved_jobs |
| MongoDB    | `careerconnect_ai`       | Python | resume_analyses, interview_sessions, prep_contents                                               |
| MySQL      | `careerconnect_learning` | Node   | technologies, questions, answers, resources                                                      |
| Firestore  | optional                 | Node   | realtime notification mirror                                                                     |

Rules:

- A service writes only its own schema and reads other domains through APIs.
- User identifiers are UUIDs issued by the identity service and referenced as plain values
  in other services (no cross-database foreign keys).
- Cross-domain screens are assembled in the GraphQL BFF, not by joining across databases.

## 5. Authentication and authorization

Node API is the identity provider. Java and Python validate the same tokens.

```mermaid
sequenceDiagram
  participant U as User
  participant C as Web / Mobile
  participant N as Node API
  participant J as Java service
  participant P as Python service
  U->>C: email + password
  C->>N: POST /api/auth/login
  N->>N: verify argon2id hash
  N-->>C: RS256 access token (15 min) + refresh cookie (7 days)
  C->>J: GET /api/jobs (Bearer access token)
  J->>N: GET /.well-known/jwks.json (cached public keys)
  J->>J: verify signature, issuer, audience, expiry, roles
  J-->>C: jobs
  C->>N: GraphQL dashboard
  N->>J: GET /api/applications/me (internal service token)
  N-->>C: aggregated dashboard
  C->>N: POST /api/resumes/analyse
  N->>P: forward user token + file reference
  P->>P: validate token against JWKS, check role
  P-->>N: score + suggestions
```

- **Passwords:** argon2id hashes only.
- **Access token:** RS256, 15 minutes, claims `sub`, `roles`, `iss`, `aud`.
- **Refresh token:** random 256-bit value, stored hashed, rotated on every use; reuse
  revokes the whole session family.
- **Authorization:** Node middleware and Java request rules check roles
  `JOB_SEEKER`, `RECRUITER`, `ADMIN`. Row-level ownership checks always accompany role checks.
- **Service calls:** short-lived `internal:*` tokens will be minted by Node in the GraphQL phase;
  never reuse a user token for a different user's data.
- **Google login:** enabled by configuration through Firebase Auth. Without Firebase
  configuration the endpoint is not exposed - there is no fake login path.

## 6. Communication rules

| Call                                            | Protocol                      | Reason                                                                |
| ----------------------------------------------- | ----------------------------- | --------------------------------------------------------------------- |
| Clients → Node (auth, profile, tracker, AI)     | REST `/api/*`                 | Simple request/response, clear status codes, easy file upload         |
| Clients → Java (jobs, applications, interviews) | REST `/api/*`                 | Pagination, filtering, OpenAPI contract, validation errors            |
| Clients → Node dashboard/profile summary        | GraphQL `/graphql`            | One round trip for several resources; typed React hooks               |
| Node → Java (BFF aggregation)                   | REST + forwarded bearer token | Java exposes one documented contract; GraphQL does not leak into Java |
| Node → Python (AI)                              | REST, user token forwarded    | Python validates the same JWT; no duplicate auth system               |

GraphQL is used for dashboard/profile aggregation and a small set of tracker mutations such as
save, unsave, status changes, notes and interviews. File uploads and job search stay on REST:
predictable caching, HTTP semantics, streaming uploads and a generated OpenAPI document.

## 7. Ports

| Service           | Port  | Notes                                              |
| ----------------- | ----- | -------------------------------------------------- |
| Web               | 5173  | Vite dev server                                    |
| Node API          | 4000  | REST, GraphQL, JWKS                                |
| Java job service  | 8081  | Swagger UI at `/swagger-ui.html`                   |
| Python AI service | 8000  | OpenAPI docs at `/docs`                            |
| PostgreSQL        | 5433  | Compose maps to 5432; native Postgres may use 5432 |
| MongoDB           | 27018 | Compose maps to 27017; native Mongo may use 27017  |
| MySQL             | 3307  | Learning module only                               |
| Mailpit           | 8025  | Local email inbox; SMTP on 1025                    |

## 8. Local-first strategy

| Capability         | Default (no accounts)                             | Live mode                            |
| ------------------ | ------------------------------------------------- | ------------------------------------ |
| Authentication     | Email/password with JWT                           | Google login via Firebase Auth       |
| Resume files       | Local upload directory behind a storage interface | Firebase Storage                     |
| Push notifications | In-app + email through Mailpit                    | Firebase Cloud Messaging             |
| Realtime mirror    | Postgres notifications only                       | Firestore listener                   |
| AI generation      | Deterministic rule-based engine                   | OpenAI-compatible or Gemini provider |

Adapters are chosen by environment variables. Tests always run the offline path, so they
never depend on network access or paid keys.

## 9. Failure behaviour

| Failure             | User-visible effect                                        | Recovery                          |
| ------------------- | ---------------------------------------------------------- | --------------------------------- |
| Python service down | Resume/interview actions return `503` with a retry message | Other features keep working       |
| Java service down   | Job pages fail clearly; dashboard shows partial data       | Automatic retry, then error state |
| Node service down   | Login unavailable; existing sessions fail closed           | Service restart                   |
| Database down       | Owning service returns `503`; healthchecks fail            | Compose restart policy            |

## 10. Non-goals

- No Kubernetes or service mesh.
- No event streaming; synchronous HTTP with timeouts and retries.
- No Amazon-hosted services.
- No duplicated production data across databases.
