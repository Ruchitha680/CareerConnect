# Phase 12 - Flutter demo client

Phase 12 proves that the CareerConnect APIs are platform-agnostic with a small Flutter client for
login, job search, job details and applying. It deliberately does not duplicate the full product:
React Native covers the rich job-seeker experience, while this app is a teaching demo of Dart,
widgets, async state and shared contracts.

## What changed, in order

1. **Project** - `apps/mobile-flutter` became a real Flutter app with `pubspec.yaml`,
   `analysis_options.yaml` and a pinned `pubspec.lock`. It uses `http` for REST and `provider` for
   state, as the original placeholder specified.
2. **Configuration** - `AppConfig` reads `API_BASE_URL` and `JAVA_BASE_URL` from `--dart-define`
   values, defaulting to the same ports as the other clients (`4000` and `8081`).
3. **API layer** - `ApiClient` selects the Node or Java base URL, adds JSON headers and bearer
   tokens, and converts `{ error: { code, message } }` responses into `ApiException`.
4. **Auth** - `AuthRepository.login` posts credentials, reads the rotated refresh cookie from
   `set-cookie` and builds an in-memory `AuthSession`. `AuthProvider` exposes loading and error
   state to the widgets.
5. **Jobs** - `JobRepository` searches with query/work-mode filters, loads details and submits
   applications to the same Java endpoints the web and Expo apps use.
6. **Screens** - `LoginScreen`, `JobsScreen` and `JobDetailScreen` cover loading, empty, error and
   success states. The app swaps screens when the session changes.
7. **Checks** - Flutter analyze and tests are wired into root scripts and CI, and the structure
   check requires the new files.

## How the flow works

- Sign in sends `POST /api/auth/login` to Node. The access token and the refresh cookie are kept
  only for the current app session.
- Job search and details call Java (`GET /api/jobs`, `GET /api/jobs/:id`) with the bearer token.
  Java validates the Node-issued JWT from the same JWKS as the other clients.
- Applying posts `{ jobId, seekerId, resumeUrl, coverLetter }` to `POST /api/applications`.
- A new session replaces the login screen with the job list through `ChangeNotifierProvider`.

## Flutter-specific decisions

- `provider` keeps the widget tree simple: one `AuthProvider` owns the session, and screens receive
  repositories through constructors so tests can inject fakes.
- `http.Client` is injected into `ApiClient`, so every API test uses `MockClient` with no network.
- Tokens are **in memory only**. This is a demo client; the Expo app is the reference for secure
  refresh-token storage. Closing and reopening the Flutter app requires signing in again.
- No mobile secure storage, deep links or push notifications: those belong to Phase 11 and Phase 13.
- `ThemeMode.system` selects the light or dark indigo theme, both using the bundled Fraunces font;
  the jobs filters wrap instead of overflowing on narrow screens.

## Edge cases covered

- Invalid email or short password are rejected before any API call.
- API errors show their backend `code`/`message`; network failures show a friendly fallback.
- Empty search filters produce a clean `/api/jobs` request, not `?query=&workMode=`.
- Empty and error job lists have explicit states.
- Job IDs are URL-encoded and resume URLs are validated before submitting an application.

## Tests

- Flutter: config, API client, auth repository, job repository and login widget tests (15 tests).
- Existing Java, Node, Python, web and Expo suites remain unchanged.

## How to verify

```bash
npm run flutter:analyze
npm run flutter:test
npm run check
```

To run against local services:

```bash
flutter run --dart-define=API_BASE_URL=http://localhost:4000 \
            --dart-define=JAVA_BASE_URL=http://localhost:8081
```

Use your machine's LAN IP instead of `localhost` on a physical device or emulator.

## Interview notes

**Why a second mobile client?** The brief asks for Flutter experience. A focused demo shows the
same REST/JWT contracts work across React, React Native and Dart without changing the backend.

**Why not duplicate the Expo app?** Feature parity is not the goal here. The Expo app already
covers notifications, secure storage, resume analysis and interview practice. This app exists to
demonstrate platform-agnostic API design and Flutter fundamentals.

**Why inject `http.Client`?** It keeps tests deterministic and fast. A `MockClient` can assert the
URL, headers and body of every request without starting a server.
