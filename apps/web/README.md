# Web app (React + TypeScript)

Professional SaaS-style web client for job seekers, recruiters and admins.

**Phase:** 6 implemented (app shell, theme, routing, auth pages, states). Later: 7
(jobs/tracker), 8 (GraphQL), 10 (dashboards), 13 (analytics).

## Stack

- React 19 + TypeScript + Vite 6
- Tailwind CSS 4 (Vite plugin) for styling
- React Router 7 for routing and protected routes
- Native Fetch API for REST calls through one typed wrapper (`src/lib/api.ts`)
- Apollo Client for GraphQL dashboard/profile queries (Phase 8)
- Jest 30 + React Testing Library for component tests

## Commands

```bash
npm install
npm run web:dev        # Vite dev server on http://localhost:5173
npm run web:typecheck
npm run web:test
npm run web:build      # typecheck + production bundle in apps/web/dist
```

`VITE_API_URL` in `.env` selects the Node API base URL; it defaults to
`http://localhost:4000`. Only `VITE_*` values are exposed to the browser.

## Layout

```text
src/
  app/          app shell, routing, providers, theme
  components/   reusable UI (buttons, cards, tables, charts)
  features/     auth, jobs, tracker, resume, interview, recruiter, admin
  lib/          fetch wrapper, apollo client, helpers
  styles/       Tailwind entry + design tokens
  types/        app-specific types (shared ones come from @careerconnect/shared-types)
test/           Jest + Testing Library tests
```

## Routes implemented in Phase 6

| Route              | Access        | Purpose                                  |
| ------------------ | ------------- | ---------------------------------------- |
| `/`                | public        | Landing page                             |
| `/login`           | public        | Sign in with the Phase 5 API             |
| `/register`        | public        | Create seeker/recruiter/admin account    |
| `/verify-email`    | public        | Consume a verification token             |
| `/forgot-password` | public        | Request a single-use reset token         |
| `/reset-password`  | public        | Set a new password                       |
| `/dashboard`       | authenticated | First protected screen with empty states |
| `*`                | public        | Not-found empty state                    |

Login, register, email verification, password reset, refresh and logout call the real Node
API on port `4000`. Start the API before using the forms; there is no mock backend.

## Planned routes

Job search, job details, saved jobs, tracker, resume, AI interview, interviews, recruiter
dashboard, create job, applicants, admin dashboard, profile/settings.
