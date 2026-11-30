# Phase 6 - Web foundation

## Goal in plain words

Phases 1–5 built the plan, the databases and the two backends. There was still no screen a
person could open. Phase 6 creates the React web app: a shell with a header and footer, a
theme switch, pages for every authentication step, and reusable loading/empty/error states.
The pages call the real Node API endpoints from Phase 5 — there is no fake login.

## What was built

### 1. A real Vite workspace

`apps/web` is now an npm workspace (`@careerconnect/web`) with its own `package.json`,
TypeScript configuration, Vite configuration, Jest configuration and production build.
The root scripts `web:dev`, `web:build`, `web:typecheck` and `web:test` call it.

### 2. App shell and routing

`App.tsx` wraps the whole app in `ThemeProvider` and `AuthProvider`, then renders `SiteLayout`
around the route table in `routes.tsx`. `main.tsx` is the only file that creates the React root
and attaches `BrowserRouter`.

Public routes: `/`, `/login`, `/register`, `/verify-email`, `/forgot-password`, `/reset-password`.
Protected route: `/dashboard`. Anything else renders `NotFoundPage`.

### 3. Design system

Tailwind CSS v4 is loaded by the Vite plugin. `styles/index.css` imports Tailwind and defines a
class-based `dark` variant, so `ThemeProvider` adds or removes `dark` on `<html>`.
Small UI pieces live in `components/ui`: `Button`, `Card`, `Field`, `Alert`, `Spinner`,
`EmptyState` and `ErrorState`. Pages compose these pieces instead of repeating markup.

### 4. Theme

`ThemeProvider` follows `(prefers-color-scheme: dark)` in the browser, applies the `dark`
class to `<html>`, and listens for system changes so the theme updates without a manual toggle.
The same system setting drives the Expo and Flutter clients. Fraunces is bundled through
`@fontsource/fraunces`, and the `brand-*` colour tokens are defined once in `styles/index.css` so
buttons, links and the landing hero share one palette.

### 5. Real authentication pages

`features/auth/auth-api.ts` is a thin typed wrapper around the Phase 5 endpoints:
register, verify-email, login, refresh, me, forgot-password, reset-password and logout.
`AuthProvider` keeps the session in memory:

- on startup it calls `/api/auth/refresh` (the refresh token is an httpOnly cookie) and then
  `/api/auth/me`;
- while that check runs, `status` is `loading`;
- successful login sets `user`, `accessToken` and `status = "authenticated"`;
- logout calls the API, then clears local state in a `finally` block.

The access token is deliberately **not** in local storage. JavaScript can still use it, but a
stolen local-storage entry cannot become a session. `ProtectedRoute` shows a spinner during
restoration, redirects anonymous visitors to `/login`, remembers the original path in router
state, and otherwise renders the protected page.

Pages validate input before calling the API, show server messages in `Alert`, and disable
their submit button while a request is in flight. Registration and password reset show the
local-development token returned by the Node API, with a link to the next step. Registration checks
a matching confirm-password field locally, and the split layout uses local job-themed SVG artwork
instead of remote images. Shared fields use floating labels, branded focus and error states, and
show/hide password controls.

### 6. Dashboard states

`DashboardPage` greets the signed-in user, shows their role, and uses three `EmptyState`
cards for applications, saved jobs and interviews. Unverified accounts see `ErrorState`.
These are honest foundation screens: they explain what will arrive later instead of showing
fake numbers.

## Why this order

Building the UI before auth would mean rewriting every screen once real tokens exist.
Building it after Phase 5 means the forms talk to real endpoints from day one. The design
system and state components also give Phases 7–10 a shared vocabulary, so new screens do not
invent their own buttons, spinners or error boxes.

## File tour

| File                                       | Job                                                          |
| ------------------------------------------ | ------------------------------------------------------------ |
| `package.json`                             | Workspace name, scripts and web dependencies                 |
| `tsconfig.json`                            | Strict types, React JSX, path to shared types                |
| `tsconfig.jest.json`                       | CommonJS variant used only by Jest                           |
| `jest.config.js`                           | jsdom environment, ts-jest transform, CSS mock               |
| `jest.setup.ts`                            | jest-dom matchers and TextEncoder polyfill for React Router  |
| `vite.config.ts`                           | React + Tailwind plugins, shared-types alias, API URL define |
| `index.html`                               | HTML entry point with `#root`                                |
| `src/main.tsx`                             | Mounts React with `BrowserRouter`                            |
| `src/styles/index.css`                     | Tailwind entry and dark variant                              |
| `src/app/App.tsx`                          | Providers + layout + routes                                  |
| `src/app/routes.tsx`                       | The route table                                              |
| `src/app/SiteLayout.tsx`                   | Header, navigation, theme button, footer                     |
| `src/app/ThemeProvider.tsx`                | Theme state, persistence and `<html>` class                  |
| `src/app/NotFoundPage.tsx`                 | Empty state for unknown routes                               |
| `src/lib/config.ts`                        | API base URL compiled by Vite                                |
| `src/lib/api.ts`                           | `fetch` wrapper, error class, message helper                 |
| `src/types/auth.ts`                        | Web-side auth types; `Role` comes from shared-types          |
| `src/features/auth/auth-api.ts`            | One function per Node auth endpoint                          |
| `src/features/auth/AuthProvider.tsx`       | Session state and auth actions                               |
| `src/features/auth/ProtectedRoute.tsx`     | Loading, redirect and outlet logic                           |
| `src/features/auth/*Page.tsx`              | The five auth forms                                          |
| `src/features/landing/LandingPage.tsx`     | Public marketing page                                        |
| `src/features/dashboard/DashboardPage.tsx` | First protected screen                                       |
| `src/components/ui/*`                      | Reusable presentational components                           |
| `test/*`                                   | API, form, route, theme and state tests                      |

## How a request travels

```text
User types email + password
  -> LoginPage validates locally
  -> useAuth().login()
  -> authApi.login()
  -> apiFetch() adds JSON headers and credentials: "include"
  -> POST http://localhost:4000/api/auth/login
  -> Node sets refresh cookie and returns accessToken + user
  -> AuthProvider stores them in memory
  -> React Router navigates to /dashboard
```

## Verification

```bash
npm run web:typecheck
npm run web:test
npm run web:build
npm run check:structure
```

Result: typecheck passes, 13 Jest tests in 6 suites pass, and Vite produces a production
bundle. Manual check:

```bash
cp .env.example .env
npm run node:run     # terminal 1, Node API on :4000
npm run web:dev      # terminal 2, web app on :5173
```

Register, verify the local token, sign in, open `/dashboard`, and toggle dark mode.
The Node API must be running; the web app has no mock backend.

## Interview Q&A

**1. Why keep the access token in memory instead of local storage?**
Local storage survives page reloads and is readable by any script on the origin. Keeping the
short-lived access token in React memory limits exposure; the long-lived refresh token stays
in an httpOnly cookie that JavaScript cannot read.

**2. Why does the app call `/refresh` on startup?**
A page reload clears memory. The refresh cookie lets the app silently obtain a new access
token, so the user does not have to sign in again. Until that finishes, the router shows a
spinner instead of briefly showing a logged-out page.

**3. Why export the route table from `routes.tsx`?**
`App.tsx` stays about providers and layout. Tests can also render a selected route with
`MemoryRouter` without starting a browser server.

**4. Why a shared `apiFetch` wrapper?**
It adds the base URL, JSON headers, cookies and one error shape in one place. Every feature
gets consistent `code`, `message` and status handling.

**5. Why Tailwind instead of a component library?**
The utility classes keep the design system small and explicit. The `ui` components wrap the
repeated combinations so pages remain readable.

**6. Why does `ProtectedRoute` remember `from`?**
After login the user should land on the page they originally requested, not always on the
dashboard. Router state carries that path without putting it in the URL.

**7. Why do tests mock `useAuth` but not `apiFetch`?**
The pages are tested as isolated UI units with a controlled session. `auth-api.test.ts`
separately proves the real fetch calls and error mapping. Together they cover form behaviour
and the HTTP contract without a running backend.

**8. Why did `jest.setup.ts` need `TextEncoder`?**
React Router v7 uses web-stream utilities that jsdom does not provide. Polyfilling them from
Node's `util` module lets the router run inside Jest.

## Not in this phase

Job search, tracker CRUD, GraphQL dashboard, resume upload, AI screens, recruiter/admin pages
and mobile apps. Those arrive in Phases 7–12 against the same shell and design system.

## Next phase

Phase 7 adds job search and the application tracker UI on top of these routes and components.
