# Web app (React + TypeScript)

Professional SaaS-style web client for job seekers, recruiters and admins.

**Phase:** 6 (foundation), 7 (jobs/tracker), 8 (GraphQL), 10 (dashboards), 13 (analytics)

## Stack

- React + TypeScript + Vite
- Tailwind CSS for styling
- React Router for routing
- Native Fetch API for REST calls (small typed wrapper for tokens and errors)
- Apollo Client for GraphQL dashboard/profile queries
- Jest + React Testing Library for tests

## Port

`5173` (Vite dev server)

## Planned layout

```
src/
  app/          app shell, routing, providers
  components/   reusable UI (buttons, cards, tables, charts)
  features/     auth, jobs, tracker, resume, interview, recruiter, admin
  lib/          fetch wrapper, apollo client, helpers
  styles/       Tailwind entry + design tokens
  types/        app-specific types (shared ones come from @careerconnect/shared-types)
```

## Planned routes

Landing, login, register, verify-email, forgot/reset password, job seeker dashboard,
job search, job details, saved jobs, tracker, resume, AI interview, interviews,
recruiter dashboard, create job, applicants, admin dashboard, profile/settings.

Code is added in the phase listed above; this folder is a documented contract, not a stub app.
