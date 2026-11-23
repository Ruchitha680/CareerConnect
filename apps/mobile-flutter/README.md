# Flutter demo client

A focused Flutter client used to demonstrate cross-platform API reuse.

**Phase:** 12 (complete)

## Scope (deliberately small)

- Login
- Job search and filter
- Job details
- Apply for a job

## Stack

- Flutter 3.41 / Dart 3.11
- `http` for REST calls
- `provider` for simple state management
- `MockClient` for API tests

## Why a separate client

The brief asks for Flutter experience. Rather than duplicating the entire product,
this client proves the backend APIs are platform-agnostic and documents Dart/Flutter
fundamentals: widgets, state, async calls and error handling.

It consumes the same endpoints as the web and React Native apps. The Expo app remains
the reference for the full job-seeker experience (secure storage, resume AI, interview
practice and notifications).

## Layout

- `lib/config.dart` - `--dart-define` base URLs with local defaults
- `lib/core/api_client.dart` - REST client, bearer header and shared error mapping
- `lib/auth/` - login repository and `AuthProvider` session state
- `lib/jobs/` - job models and search/details/apply repository
- `lib/screens/` - login, jobs list and job detail/apply screens
- `test/` - config, API, auth, jobs and widget tests

## Running locally

Start the Node API and Java job service, then:

```bash
flutter pub get
flutter run \
  --dart-define=API_BASE_URL=http://localhost:4000 \
  --dart-define=JAVA_BASE_URL=http://localhost:8081
```

Use your machine's LAN IP on a physical device or emulator. Tokens live in memory only,
so reopening the app requires signing in again.

## Verification

```bash
flutter analyze
flutter test
```

From the repository root: `npm run flutter:analyze` and `npm run flutter:test`.
