# React Native app (Expo + TypeScript)

Android-first mobile client that talks to the same Node and Java APIs as the web app.

**Phase:** 11

## Stack

- Expo + React Native + TypeScript
- Expo Router for navigation
- Native Fetch API for REST, Apollo Client for GraphQL
- Expo Notifications (Firebase Cloud Messaging on Android)
- SecureStore for tokens

## Planned screens

Login, register, job search with filters, job details, apply, application tracker,
resume upload, interview preparation, notifications, profile/settings.

## Integration rules

- Base URLs come from `app.config.ts` reading environment variables.
- Access token is stored with `expo-secure-store`, never in plain AsyncStorage.
- The mobile app uses the same endpoints as web; no mobile-only backend.

## Testing

Jest with `jest-expo` and React Native Testing Library once screens exist.
