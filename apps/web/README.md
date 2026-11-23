# Web app (React + TypeScript)

Professional SaaS-style web client for job seekers, recruiters and admins.

**Phase:** 10 implemented (recruiter/admin workspaces, GraphQL dashboard, jobs, tracker, resume and
interview practice). Later: 11 (mobile app), 13 (notifications/analytics).

## Stack

- React 19 + TypeScript + Vite 6
- Tailwind CSS 4 (Vite plugin) for styling
- React Router 7 for routing and protected routes
- Native Fetch API for REST calls through one typed wrapper (`src/lib/api.ts`)
- Apollo Client for GraphQL dashboard/profile queries and save mutations
- Jest 30 + React Testing Library for component tests

## Commands

```bash
npm install
npm run web:dev        # Vite dev server on http://localhost:5173
npm run web:typecheck
npm run web:test
npm run web:build      # typecheck + production bundle in apps/web/dist
```

`VITE_API_URL` selects the Node API base URL and defaults to `http://localhost:4000`.
`VITE_JAVA_URL` selects the Java job service and defaults to `http://localhost:8081`.
Only `VITE_*` values are exposed to the browser.

## Layout

```text
src/
  app/          app shell, routing, providers, theme
  components/   reusable UI (buttons, cards, tables, charts)
  features/     auth, graphql, jobs, tracker, resume, interview, recruiter, admin
  lib/          fetch wrapper, config, helpers
  styles/       Tailwind entry + design tokens
  types/        app-specific types (shared ones come from @careerconnect/shared-types)
test/           Jest + Testing Library tests
```

## Routes implemented

| Route                   | Access        | Purpose                                       |
| ----------------------- | ------------- | --------------------------------------------- |
| `/`                     | public        | Landing page                                  |
| `/login`                | public        | Sign in with the Phase 5 API                  |
| `/register`             | public        | Create seeker/recruiter/admin account         |
| `/verify-email`         | public        | Consume a verification token                  |
| `/forgot-password`      | public        | Request a single-use reset token              |
| `/reset-password`       | public        | Set a new password                            |
| `/dashboard`            | authenticated | GraphQL summary, save/unsave and action links |
| `/jobs`                 | authenticated | Search and filter jobs with pagination        |
| `/jobs/:id`             | authenticated | Details, save and apply                       |
| `/saved`                | authenticated | Saved jobs from the Java service              |
| `/tracker`              | authenticated | Applications and interview dates              |
| `/tracker/:id`          | authenticated | Status updates and notes                      |
| `/resume`               | job seeker    | PDF upload and analysis history               |
| `/resume/:id`           | job seeker    | Score, reasons, suggestions and PDF download  |
| `/interview-prep`       | job seeker    | Generate questions and list practice sessions |
| `/interview-prep/:id`   | job seeker    | Submit answers and review feedback            |
| `/recruiter`            | recruiter     | Owner-scoped dashboard counts                 |
| `/recruiter/postings`   | recruiter     | Create and publish/close owned postings       |
| `/recruiter/applicants` | recruiter     | Review applicants, resume refs and stages     |
| `/recruiter/interviews` | recruiter     | Schedule and update owned interviews          |
| `/admin/moderation`     | admin         | Review reported jobs and publish/close them   |
| `/admin/analytics`      | admin         | Simple platform counts and stage breakdown    |
| `*`                     | public        | Not-found empty state                         |

Auth pages and the resume/interview tools call the real Node API on port `4000`. Job, saved-job,
application, note and interview tracking screens call the Java service on port `8081` with the
access token from the Node API. Start the services and databases before using the app; there is no
mock backend. Resume uploads use `FormData`, and stored PDFs are downloaded through `apiFetchBlob`.

## Planned routes

Profile/settings in Phase 11+ and role-specific mobile navigation in Phase 11.
