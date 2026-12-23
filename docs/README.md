# Documentation

Start with the architecture, then read the phase note for what was actually built.

| File                                                                       | Read it for                                                          |
| -------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| [01-architecture.md](01-architecture.md)                                   | Service boundaries, data ownership, auth flow, ports                 |
| [02-tech-choices.md](02-tech-choices.md)                                   | Every technology and the reason it is used                           |
| [03-decisions.md](03-decisions.md)                                         | Decision records with trade-offs                                     |
| [04-workflow.md](04-workflow.md)                                           | Branches, commits, checks, definition of done                        |
| [05-roadmap.md](05-roadmap.md)                                             | The 17 phases and their exit criteria                                |
| [06-testing-and-security.md](06-testing-and-security.md)                   | Test pyramid and security controls per phase                         |
| [phase-01-foundation.md](phase-01-foundation.md)                           | Phase 1 teaching notes, file tour, interview Q&A                     |
| [phase-02-database.md](phase-02-database.md)                               | Phase 2 schema design, migrations, seed, verification, interview Q&A |
| [phase-03-java-job-service.md](phase-03-java-job-service.md)               | Phase 3 REST service, JPA mapping, search, tests, interview Q&A      |
| [phase-04-node-api.md](phase-04-node-api.md)                               | Phase 4 Express service, profiles, logging, errors, interview Q&A    |
| [phase-05-auth-rbac.md](phase-05-auth-rbac.md)                             | Phase 5 JWT/JWKS, refresh rotation, RBAC, key files                  |
| [phase-06-web-foundation.md](phase-06-web-foundation.md)                   | Phase 6 React shell, theme, auth pages, states, file tour            |
| [phase-07-jobs-tracker.md](phase-07-jobs-tracker.md)                       | Phase 7 job search, saved jobs, apply, tracker, notes, interviews    |
| [phase-08-graphql-apollo.md](phase-08-graphql-apollo.md)                   | Phase 8 GraphQL BFF, Apollo Client, dashboard queries and mutations  |
| [phase-09-resume-ai.md](phase-09-resume-ai.md)                             | Phase 9 PDF upload, scoring, interview practice and private history  |
| [phase-10-recruiter-admin.md](phase-10-recruiter-admin.md)                 | Phase 10 recruiter workspace, applicants, moderation and analytics   |
| [phase-11-mobile-rn.md](phase-11-mobile-rn.md)                             | Phase 11 Expo client, secure tokens, jobs, tracker and AI flows      |
| [phase-12-flutter-demo.md](phase-12-flutter-demo.md)                       | Phase 12 Flutter demo, API reuse, login, search and apply            |
| [phase-13-notifications-analytics.md](phase-13-notifications-analytics.md) | Phase 13 notifications, reminders, delivery adapters and charts      |
| [phase-14-testing-hardening.md](phase-14-testing-hardening.md)             | Phase 14 full suite, 429 rate limits and accessibility pass          |
| [phase-15-docker-cicd.md](phase-15-docker-cicd.md)                         | Phase 15 Dockerfiles, full compose stack and CI image builds         |
| [phase-16-deployment.md](phase-16-deployment.md)                           | Phase 16 Render Blueprint, env guide, deploy steps and interview Q&A |
| [phase-17-deployment-smoke.md](phase-17-deployment-smoke.md)               | Phase 17 post-deploy smoke runner and verification guide             |
| [phase-18-profile-management.md](phase-18-profile-management.md)             | Phase 18 profile editor for web/mobile backed by Node profile API     |
| [api-reference.md](api-reference.md)                                       | REST endpoints, GraphQL queries/mutations, auth and error shapes     |
| [resume-description.md](resume-description.md)                             | Resume summary, bullets and interview-ready one-liner                |

Phase notes are added as each phase completes:

- All 18 phases are documented.

Each note follows the same structure: what we built, why, which technology, how it works,
how the frontend reaches the backend, how the backend reaches the database, and how to verify it.
