# CareerConnect

CareerConnect is a full-stack job search and career management platform: job seekers can
find and apply for jobs, analyse resumes with AI, prepare for interviews and track progress;
recruiters manage postings and applicants; admins moderate the platform and view analytics.

> **Status:** All 18 phases complete (v1.2.0). Verify a deployment with `npm run deploy:smoke`.

## What the platform will do

- **Job seekers:** search and filter jobs, save favourites, apply, track applications
  (applied → assessment → interview → selected/rejected), upload and score resumes,
  practise AI-generated interview questions, manage interviews and notifications.
- **Recruiters:** create and manage job postings, review applicants and resumes,
  filter candidates, update statuses, schedule interviews and notify candidates.
- **Admins:** manage users and postings, review reported jobs, monitor activity and analytics.

## Architecture at a glance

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
  end
  web --> node
  web --> java
  rn --> node
  rn --> java
  fl --> java
  node --> pg
  node --> mysql
  node --> py
  java --> pg
  py --> mongo
```

**Three services, clear ownership:**

| Service           | Owns                                                          | Why separate                                            |
| ----------------- | ------------------------------------------------------------- | ------------------------------------------------------- |
| Node API          | Auth, users, profiles, tracker, notifications, GraphQL BFF    | Fast iteration, Apollo ecosystem, identity in one place |
| Java job service  | Companies, jobs, applications, interviews, saved jobs         | Strong typing, JPA/Hibernate relations, Spring Security |
| Python AI service | Resume analysis, interview question generation and evaluation | The needed ML libraries live in Python                  |

Full details, diagrams and data ownership: [docs/01-architecture.md](docs/01-architecture.md).

## Repository layout

```text
apps/
  web/                    React + TypeScript + Tailwind
  mobile-react-native/    Expo + TypeScript
  mobile-flutter/         Flutter demo client
services/
  node-api/               Express + TypeScript (identity, GraphQL, tracker)
  java-job-service/       Spring Boot (jobs domain)
  python-ai-service/      FastAPI (resume + interview AI)
packages/
  shared-types/           Types shared across clients and Node
database/
  postgres/ mongodb/ mysql/ diagrams/
infrastructure/
  docker/                 Database + mail containers
  github-actions/         Workflow notes (real CI lives in .github/workflows)
docs/                     Architecture, decisions, workflow, roadmap, teaching notes
scripts/                  Repository checks
```

## Technology choices

| Area               | Technology                                                                    | Used for                                                                      |
| ------------------ | ----------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| Backend (jobs)     | Java 17, Spring Boot, Spring MVC, Spring Data JPA, Hibernate, Spring Security | Job/application domain, RBAC, validation                                      |
| Backend (platform) | Node.js, Express, TypeScript                                                  | Identity, profiles, tracker, notifications, GraphQL                           |
| AI                 | Python, FastAPI, pypdf, Pydantic                                              | Resume scoring, skill matching, interview evaluation                          |
| Web                | React, TypeScript, Tailwind, React Router, Fetch API, Apollo Client           | All dashboards and pages                                                      |
| Mobile             | React Native + Expo, TypeScript; Flutter demo client                          | Android app plus a second-client demo                                         |
| APIs               | REST, GraphQL (graphql-js), OpenAPI/Swagger                                   | REST for jobs/search, GraphQL for dashboard aggregation and tracker mutations |
| Data               | PostgreSQL, MongoDB, MySQL, Firestore (optional)                              | Relational truth, AI history, learning module, realtime                       |
| Auth               | JWT RS256, JWKS, Spring Security, RBAC, Firebase Auth (optional)              | Secure sessions and role separation                                           |
| Notifications      | FCM, email (Mailpit locally), in-app                                          | Status updates, reminders, new jobs                                           |
| DevOps             | Docker, Docker Compose, GitHub Actions, Render                                | Reproducible local/dev/prod runs                                              |
| Testing            | JUnit 5, Mockito, Jest, Supertest, React Testing Library, pytest, Postman     | Unit, integration and API tests                                               |

All clients use the same bundled Fraunces font and follow the device's light/dark setting; the web
app exposes one shared set of brand colour tokens in `apps/web/src/styles/index.css`.

Every choice, with reasons and alternatives, is documented in
[docs/02-tech-choices.md](docs/02-tech-choices.md). Recorded decisions:
[docs/03-decisions.md](docs/03-decisions.md).

## Prerequisites

| Tool           | Version            | Needed for                      |
| -------------- | ------------------ | ------------------------------- |
| Node.js        | 20–26 (CI uses 22) | All TypeScript workspaces       |
| Java JDK       | 17                 | Java service (Phase 3+)         |
| Python         | 3.12+              | AI service (Phase 9+)           |
| Docker Desktop | recent             | Postgres, Mongo, MySQL, Mailpit |
| Flutter        | stable             | Flutter demo (Phase 12)         |

## Quick start (current state)

```bash
npm install                 # install root tooling and workspace packages
cp .env.example .env        # local settings (optional; defaults are safe)
python3 -m venv services/python-ai-service/.venv
services/python-ai-service/.venv/bin/pip install -r services/python-ai-service/requirements.txt
npm run check               # typecheck + structure + no-cloud + deploy config + formatting
npm run db:config           # validate the compose file
npm run db:up               # start databases (requires Docker Desktop)

# Create the schemas and demo data (native PostgreSQL example):
DATABASE_URL=postgresql://ruchitha@localhost:5432/careerconnect npm run db:setup
DATABASE_URL=postgresql://ruchitha@localhost:5432/careerconnect npm run db:verify
npm run db:mongo:init && npm run db:mongo:seed && npm run db:mongo:verify
npm run java:test           # Spring Boot unit + MockMvc tests
npm run ai:test             # Python FastAPI unit + API tests (venv required)
npm run node:typecheck      # Express service types
npm run node:test           # Express Jest + Supertest tests
npm run web:typecheck       # React TypeScript types
npm run web:test            # React Testing Library tests
npm run web:build           # Production bundle in apps/web/dist
npm run mobile:typecheck    # Expo TypeScript types
npm run mobile:test         # Expo Jest tests
npm run flutter:analyze     # Flutter static analysis
npm run flutter:test        # Flutter widget/API tests
```

Ports: web `5173` (dev) / `8080` (stack), Node API `4000`, Java `8081`, Python `8000`, Postgres `5433`,
MongoDB `27018`, MySQL `3307`, Mailpit UI `8025`.

## Documentation

| Document                                                                             | Contents                                                        |
| ------------------------------------------------------------------------------------ | --------------------------------------------------------------- |
| [docs/01-architecture.md](docs/01-architecture.md)                                   | System context, service boundaries, auth flow, data ownership   |
| [docs/02-tech-choices.md](docs/02-tech-choices.md)                                   | Every technology, where it is used, why                         |
| [docs/03-decisions.md](docs/03-decisions.md)                                         | Decision records and trade-offs                                 |
| [docs/04-workflow.md](docs/04-workflow.md)                                           | Branches, commits, checks, definition of done                   |
| [docs/05-roadmap.md](docs/05-roadmap.md)                                             | 16 phases, deliverables, tags                                   |
| [docs/06-testing-and-security.md](docs/06-testing-and-security.md)                   | Test strategy and security controls                             |
| [docs/phase-01-foundation.md](docs/phase-01-foundation.md)                           | Phase 1 teaching notes and interview Q&A                        |
| [docs/phase-02-database.md](docs/phase-02-database.md)                               | Phase 2 schema design, migrations and interview Q&A             |
| [docs/phase-03-java-job-service.md](docs/phase-03-java-job-service.md)               | Phase 3 REST service, JPA mapping and interview Q&A             |
| [docs/phase-04-node-api.md](docs/phase-04-node-api.md)                               | Phase 4 Express service, profiles, errors, logging, Q&A         |
| [docs/phase-05-auth-rbac.md](docs/phase-05-auth-rbac.md)                             | Phase 5 auth, JWT/JWKS, refresh rotation and RBAC               |
| [docs/phase-06-web-foundation.md](docs/phase-06-web-foundation.md)                   | Phase 6 React shell, theme, routing, auth pages and states      |
| [docs/phase-07-jobs-tracker.md](docs/phase-07-jobs-tracker.md)                       | Phase 7 jobs, saved jobs, apply, tracker, notes, interviews     |
| [docs/phase-08-graphql-apollo.md](docs/phase-08-graphql-apollo.md)                   | Phase 8 GraphQL BFF, Apollo dashboard, queries and mutations    |
| [docs/phase-09-resume-ai.md](docs/phase-09-resume-ai.md)                             | Phase 9 PDF upload, scoring, interview practice and history     |
| [docs/phase-10-recruiter-admin.md](docs/phase-10-recruiter-admin.md)                 | Phase 10 recruiter workspace, applicants, moderation, analytics |
| [docs/phase-11-mobile-rn.md](docs/phase-11-mobile-rn.md)                             | Phase 11 Expo mobile client                                     |
| [docs/phase-12-flutter-demo.md](docs/phase-12-flutter-demo.md)                       | Phase 12 Flutter demo client                                    |
| [docs/phase-13-notifications-analytics.md](docs/phase-13-notifications-analytics.md) | Phase 13 notifications, reminders and analytics charts          |
| [docs/phase-14-testing-hardening.md](docs/phase-14-testing-hardening.md)             | Phase 14 full-suite command, rate limits and accessibility pass |
| [docs/phase-15-docker-cicd.md](docs/phase-15-docker-cicd.md)                         | Phase 15 Dockerfiles, full compose stack and CI image builds    |
| [docs/phase-16-deployment.md](docs/phase-16-deployment.md)                           | Phase 16 Render Blueprint, env guide and interview Q&A          |
| [docs/phase-17-deployment-smoke.md](docs/phase-17-deployment-smoke.md)               | Phase 17 post-deploy smoke runner                               |
| [docs/phase-18-profile-management.md](docs/phase-18-profile-management.md)           | Phase 18 web/mobile profile editor                               |
| [docs/api-reference.md](docs/api-reference.md)                                       | REST endpoints, GraphQL operations, auth and error shapes       |
| [docs/resume-description.md](docs/resume-description.md)                             | Resume summary, bullets and interview-ready one-liner           |

## Deployment

`render.yaml` defines the Render Blueprint for managed PostgreSQL, the database setup cron,
three Docker services and the static React site. Validate it locally with
`npm run deploy:check`, then follow [docs/phase-16-deployment.md](docs/phase-16-deployment.md)
for the environment prompts and first-deploy order. After deployment, run
`npm run deploy:smoke` with the `SMOKE_*` URLs for your environment.

## Working rules

- Work is committed only when explicitly requested; checks run before every commit.
- Development defaults live in `.env.example`; real secrets never enter git.
- No Amazon-hosted services are used anywhere in this project.
- `main` must always stay runnable and clearly structured.
