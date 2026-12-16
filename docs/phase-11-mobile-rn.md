# Phase 11 - React Native app

Phase 11 adds an Android-first Expo client. It uses the same Node API and Java job service as the
web app; job-seeker flows now work away from the desktop, and recruiter/admin pages stay web-only.

## What changed, in order

1. **Workspace and tooling**
   - Turned `apps/mobile-react-native` from a placeholder into an npm workspace named
     `@careerconnect/mobile`.
   - Added Expo config, Babel/Jest config, strict TypeScript config, root `mobile:*` scripts and a
     CI `mobile-tests` job.
   - Added `EXPO_PUBLIC_API_URL` and `EXPO_PUBLIC_JAVA_URL` to `.env.example`.

2. **Shared client layer**
   - `src/lib/api.ts` centralises fetch, JSON headers, bearer tokens, Java base URLs and the shared
     `{ error: { code, message } }` error shape.
   - `src/lib/secure-store.ts` stores only the refresh token in `expo-secure-store`; the access
     token stays in memory in `AuthProvider`.
   - `src/lib/graphql.ts` creates an Apollo client for the dashboard query, and
     `src/lib/notifications.ts` handles push tokens, permissions and interview reminders.

3. **Feature API modules**
   - Auth: login, refresh, `me`, register, verify, password reset and logout.
   - Jobs: search with filters, details, saved jobs, save and unsave.
   - Tracker: apply, applications, interviews and status updates.
   - Resume: PDF pick, analyse, history, detail and private file download.
   - Interview: question generation, sessions and answer submission.
   - Profile: read and update through the Node profile routes.

4. **Screens**
   - Expo Router stack for login/register and a protected tab group for jobs, tracker, resume,
     practice, alerts and profile.
   - Route-level redirect while the session is loading or anonymous, mirroring the web
     `ProtectedRoute`.
   - Shared UI primitives keep loading, error and empty states consistent.

5. **Docs and checks**
   - Added this phase note, updated the roadmap, documentation index and app README.
   - `check-structure` requires the Phase 11 files.

## How the flow works

- On launch the app reads the refresh token from SecureStore and posts it to
  `POST /api/auth/refresh`. The Node API rotates the refresh cookie and returns a new access token.
- The app loads `GET /api/auth/me` and keeps the user plus access token in memory.
- Job and tracker screens call Java directly with the bearer token. Java validates the Node-issued
  JWT against the same JWKS the web app uses.
- Resume and interview practice call the Node BFF, which forwards to the Python AI service.
- Profile activity comes from the GraphQL `dashboard` query through Apollo.
- Interview reminders are scheduled locally with Expo Notifications; a notification tap opens the
  alerts tab.

## Mobile-specific decisions

- React Native has no browser cookie jar, so the login response's `set-cookie` header is parsed and
  the refresh token is saved in SecureStore. Refresh sends it in the request body, which the Node
  API already accepts.
- Uploaded resumes use the React Native `FormData` shape `{ uri, name, type }`.
- Private resume files are downloaded to the app cache with a bearer header and shown as a local
  file URI.
- Device base URLs come from `EXPO_PUBLIC_*` values. On a physical device, use a LAN IP.
- `useColorScheme()` selects the shared palette in `src/components/ui.tsx`, and Fraunces is loaded
  once in the root layout from `src/theme/typography.ts`.

## Edge cases covered

- No stored refresh token fails with `UNAUTHENTICATED` instead of calling the API anonymously.
- Logout clears SecureStore even when the API call fails.
- Oversized PDFs are rejected before upload.
- Past or invalid interview times do not create reminders.
- Empty job, application, interview, resume and session lists show clear states.
- Protected tabs redirect anonymous users to login.

## Tests

- Mobile: API contract tests for auth, jobs, tracker, resume, interview, notifications and shared
  UI components (35 tests).
- Existing Java, Node, Python and web suites remain unchanged.

## How to verify

```bash
npm run mobile:typecheck
npm run mobile:test
npm run node:typecheck
npm run node:test
npm run web:typecheck
npm run web:test
npm run check
```

To run the app locally, start the Node API, Java job service and Python AI service, then run
`npm run mobile:start` and open it with Expo Go.

## Interview notes

**Why keep the access token in memory?** It matches the web app. A stolen refresh token is the
worst case, so it is the only token persisted, and it lives in platform secure storage.

**Why call Java directly from the phone?** The web app already does. Java owns job and application
rows and validates the same JWT, so adding a mobile-only proxy would duplicate the BFF without
improving security.

**Why Apollo on mobile if most calls are REST?** The dashboard aggregate is already defined in the
GraphQL schema. Reusing it avoids writing a second aggregation endpoint and keeps the counts
identical across clients.
