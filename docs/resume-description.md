# Resume description

## Project summary

CareerConnect is a full-stack job search and career management platform built as a 16-phase
monorepo. Job seekers can search and save jobs, apply and track progress, get explainable resume
scores, practise interview questions and receive notifications. Recruiters manage postings,
applicants and interviews; admins moderate jobs and view analytics. The deployment uses a Render
Blueprint with managed PostgreSQL, three Docker services and a static React site.

## Short version

**CareerConnect — full-stack job and career platform.** Built a React/TypeScript web client and
Expo/Flutter demos on top of an Express GraphQL BFF, Spring Boot job service and FastAPI AI
service. Added RS256/JWKS auth with refresh rotation and RBAC, PostgreSQL/MongoDB/MySQL schemas,
explainable resume scoring, interview practice, recruiter/admin workflows, notifications and
analytics. Containerised the stack with Docker Compose, added GitHub Actions CI, and documented a
repeatable Render deployment with environment and API references.

## Bullet points

- Designed and implemented a 16-phase monorepo spanning React, React Native, Flutter, Express,
  Spring Boot, FastAPI, PostgreSQL, MongoDB and MySQL.
- Built RS256 JWT authentication with JWKS key discovery, rotating refresh tokens, argon2id
  password hashing, email verification, password reset and role-based access control.
- Created a typed GraphQL BFF that aggregates Java REST data and exposes dashboard, tracker,
  recruiter, moderation and notification operations through Apollo Client.
- Implemented an AI service that extracts text from PDFs, produces explainable 100-point resume
  scores, generates interview questions and evaluates answers with a deterministic offline provider.
- Added recruiter workspaces and admin moderation with owner-scoped resume access, status
  transitions and analytics charts.
- Added in-app, email and push notification adapters plus engagement event tracking and interview
  reminders.
- Hardened the codebase with a full `npm run test:all` suite, 429 rate limits with `Retry-After`,
  stable error codes and an accessibility pass.
- Containerised all services with production-style Dockerfiles and a nine-service Docker Compose
  stack; added CI jobs for types, tests, audits, compose validation and image builds.
- Added `render.yaml`, a deployment/env guide and an API/GraphQL reference so the platform can be
  recreated from code instead of dashboard clicks.

## Interview-ready one-liner

“CareerConnect is a deployed monorepo where React and mobile clients talk to an Express BFF, a
Spring Boot job service and a FastAPI AI service, with JWT/JWKS security, three databases,
GraphQL aggregation, explainable AI features, full CI and a Render Blueprint for repeatable ops.”

## Technologies to list

TypeScript, React, Vite, Tailwind CSS, Apollo GraphQL, Node.js, Express, Zod, Jest, Supertest,
Java 17, Spring Boot, Spring Security, JPA/Hibernate, JUnit, Mockito, Python 3.12, FastAPI,
Pytest, PostgreSQL, MongoDB, MySQL, Docker, Docker Compose, GitHub Actions, Render, Expo, Flutter.
