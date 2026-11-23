# React Native app (Expo + TypeScript)

Android-first mobile client that talks to the same Node and Java APIs as the web app.

**Phase:** 11 (complete)

## Stack

- Expo 58, React Native, React 19, TypeScript
- Expo Router for navigation
- Native Fetch for REST, Apollo Client for the GraphQL dashboard
- Expo Notifications for push tokens and interview reminders
- SecureStore for the refresh token

## Screens

- `app/login.tsx`, `app/register.tsx` - sign in and create an account
- `app/(app)/jobs.tsx`, `app/(app)/job-details.tsx` - search, save and apply
- `app/(app)/tracker.tsx` - applications, interviews, reminders and cancellations
- `app/(app)/resume.tsx` - PDF upload, analysis, history and file download
- `app/(app)/interviews.tsx` - question generation and answer feedback
- `app/(app)/notifications.tsx`, `app/(app)/profile.tsx` - device alerts and account details

`app/(app)/_layout.tsx` redirects anonymous users to login, so the tabs are protected at the
route level, not just hidden.

## Integration rules

- Base URLs come from `EXPO_PUBLIC_API_URL` and `EXPO_PUBLIC_JAVA_URL` in `app.config.ts` and
  `src/lib/config.ts`. Use a LAN IP when testing on a physical device.
- The access token stays in memory in `AuthProvider`. Only the refresh token is stored with
  `expo-secure-store`.
- React Native has no cookie jar, so login reads `set-cookie` and refresh sends the token in the
  request body.
- The mobile app uses the same endpoints as web; there is no mobile-only backend.

## Running locally

Start the Node API, Java job service and Python AI service, then:

```bash
npm run mobile:start
```

Open the QR code with Expo Go, or press `a` for an Android emulator.

## Testing

```bash
npm run mobile:typecheck
npm run mobile:test
```

Jest uses `jest-expo`; component tests use React Native Testing Library.
