# Technology choices

Principle: use each technology where it has a real advantage, and document the trade-off.
Nothing is included just to lengthen a stack list.

## Languages

| Language   | Where                                          | Why                                                                           |
| ---------- | ---------------------------------------------- | ----------------------------------------------------------------------------- |
| Java       | Job service                                    | Strong typing, mature Spring ecosystem, JPA/Hibernate, Spring Security, JUnit |
| TypeScript | Node API, web, React Native, shared types      | Compile-time contracts across the stack; safer refactors                      |
| JavaScript | Build scripts, tooling                         | Node runtime scripting; no framework needed                                   |
| Python     | AI service                                     | pypdf, Pydantic and rule-based text scoring are Python-first                  |
| SQL        | Migrations, analytics queries, learning module | Explicit joins, indexes and constraints are part of the teaching goal         |

## Selection by feature

| Feature                           | Technology                                                      | Reason                                                                                                      | Alternative considered                                     |
| --------------------------------- | --------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------- |
| Jobs, applications, interviews    | Java 17, Spring Boot, Spring MVC, Spring Data JPA, Hibernate    | Relational domain with many relationships; declarative transactions; Bean Validation; pagination built in   | Node-only job module (weaker relational/JPA demonstration) |
| Job search and filtering          | Spring Data JPA Specifications + PostgreSQL indexes             | Type-safe dynamic filters; inspectable SQL; index-aware query design                                        | Raw SQL in the controller layer                            |
| Identity and profiles             | Node.js, Express, TypeScript                                    | Small, fast, easy to test; shares types with clients; single identity owner                                 | Spring Security as identity provider                       |
| Tokens                            | RS256 JWT with a JWKS endpoint                                  | Java and Python verify tokens with public keys only; no shared signing secret                               | HS256 shared secret (simpler, weaker key distribution)     |
| Authorization                     | Spring Security resource server + Node middleware + RBAC claims | Each service enforces its own rules; no trust in the client                                                 | Gateway-only authorization (single point of failure)       |
| Application tracker               | Node REST + PostgreSQL                                          | Frequent small writes, notes and history; simple ownership checks                                           | Put tracker inside the Java service                        |
| Dashboard and profile aggregation | GraphQL, Apollo Server, Apollo Client                           | One typed request for several resources; fewer round trips for dashboards                                   | Pure REST (more calls)                                     |
| Writes, uploads, job search       | REST with OpenAPI/Swagger                                       | Clear HTTP semantics, streaming uploads, generated client docs                                              | GraphQL mutations everywhere                               |
| Resume analysis                   | Python, FastAPI, pypdf, Pydantic                                | Deterministic taxonomy/rubric scoring and fast API layer                                                    | Java ML libraries                                          |
| Resume PDF extraction             | pypdf                                                           | Reliable text extraction and page handling                                                                  | Manual byte parsing                                        |
| Primary relational data           | PostgreSQL 18                                                   | Transactions, constraints, JSONB where useful, strong indexing, three schemas in one server                 | MySQL as primary (weaker for this mix of features)         |
| AI and analysis history           | MongoDB 8                                                       | Document-shaped, fast-changing results; no schema migrations for prompts                                    | Relational JSON columns                                    |
| Learning module                   | MySQL 8.4                                                       | Teaches a second SQL dialect, driver and migration flow in isolation                                        | Duplicating production tables in MySQL (rejected)          |
| Realtime notifications            | Firebase Firestore (optional)                                   | Real-time listeners on mobile/web with little code                                                          | WebSocket server (more infrastructure)                     |
| Resume file storage               | Local disk adapter by default; Firebase Storage when configured | Offline development; managed storage in production                                                          | Committing files to git (rejected)                         |
| Web UI                            | React, TypeScript, Vite, Tailwind CSS                           | Component model, typed props, fast dev server, utility-first responsive styling                             | Next.js (SSR not required for a dashboard product)         |
| Routing                           | React Router                                                    | Standard client-side routing with protected routes                                                          | Hand-rolled router                                         |
| HTTP client                       | Native Fetch API + small typed wrapper                          | Built into browsers, Node and React Native; no extra dependency; wrapper handles tokens, refresh and errors | Third-party HTTP client (extra dependency, rejected)       |
| Charts                            | Recharts                                                        | Simple composable React charts for analytics                                                                | Heavy charting suites                                      |
| Android app                       | React Native, Expo, TypeScript                                  | Reuses TypeScript knowledge and API contracts; Expo simplifies builds and notifications                     | Fully native apps (more effort, less reuse)                |
| Second mobile client              | Flutter, Dart                                                   | Demonstrates a second UI toolkit against the same APIs                                                      | Full feature parity in Flutter (unnecessary duplication)   |
| Auth provider integration         | Firebase Authentication (optional)                              | Google login and managed identity when configured                                                           | OAuth implementation from scratch                          |
| Push notifications                | Firebase Cloud Messaging + expo-notifications                   | Standard Android/web push delivery                                                                          | Custom push service                                        |
| Transactional email               | Nodemailer + Mailpit locally                                    | Real SMTP flow without sending real email in tests                                                          | Paid email provider for development                        |
| Java build                        | Maven wrapper (`mvnw`)                                          | Reproducible builds without a global Maven install                                                          | Gradle (no advantage here)                                 |
| Java tests                        | JUnit 5, Mockito, MockMvc                                       | Fast unit and HTTP-slice tests; real PostgreSQL smoke run in each phase                                     | H2-only tests (dialect drift)                              |
| Node tests                        | Jest, Supertest                                                 | Route-level tests against the Express app without opening a port                                            | Manual curl checks                                         |
| Web tests                         | Jest, React Testing Library                                     | Behaviour-focused component tests                                                                           | Snapshot-only tests                                        |
| AI tests                          | pytest, httpx                                                   | Fast API tests with deterministic offline engine                                                            | Live provider calls in CI                                  |
| API exploration                   | Postman collection                                              | Shareable manual verification and demos                                                                     | None                                                       |
| Local infrastructure              | Docker, Docker Compose                                          | One command for Postgres, Mongo, MySQL, Mailpit; healthchecked                                              | Native installs only                                       |
| CI/CD                             | GitHub Actions                                                  | Native to the repository; matrices for Node/Java/Python                                                     | External CI service                                        |
| Deployment                        | Render + Docker images                                          | No Amazon-hosted services; managed Postgres/Mongo; simple env vars                                          | Self-managed servers                                       |
| Editors and design                | VS Code, IntelliJ IDEA, Figma                                   | Day-to-day development and UI design references                                                             | None (tooling, not runtime)                                |

## Deliberate omissions

- **No GraphQL for file upload or writes** - REST is simpler and better documented for those.
- **No MySQL in production paths** - it exists only for the learning module.
- **No MongoDB for users or jobs** - those need constraints and joins.
- **No Flutter feature parity** - the demo client proves API reuse without duplicating the product.
- **No Amazon-hosted services anywhere** - a hard project rule, enforced by a repository check.
