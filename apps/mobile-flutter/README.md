# Flutter demo client

A focused Flutter client used to demonstrate cross-platform API reuse.

**Phase:** 12

## Scope (deliberately small)

- Login
- Job search and filter
- Job details
- Apply for a job

## Stack

- Flutter + Dart
- `http` for REST calls
- `provider` for simple state management

## Why a separate client

The brief asks for Flutter experience. Rather than duplicating the entire product,
this client proves the backend APIs are platform-agnostic and documents Dart/Flutter
fundamentals: widgets, state, async calls and error handling.

It consumes the same endpoints as the web and React Native apps.
