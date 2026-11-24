# Phase 14 - Testing and hardening

Phase 14 is a cleanup pass. It does not add a new product feature. It makes the existing
features easier to trust: one command runs every suite, a flaky test is fixed, rate limits
behave correctly, and the web layout has a keyboard-friendly skip link.

## What was built

- `npm run test:all`: runs typechecks and all six test suites (Node, web, Expo, Java, Python,
  Flutter) in one command. CI still runs them as separate jobs.
- Fixed the flaky admin analytics test. It now waits for both GraphQL queries instead of
  assuming the notification query finished with the jobs query.
- Hardened rate limiting in the Node API:
  - blocked requests get `429 RATE_LIMITED` with a `Retry-After` header instead of `400`;
  - expired buckets are removed and bucket count is capped, so the in-memory map cannot grow
    forever;
  - AI routes now have their own limit (`RATE_LIMIT_MAX` / `RATE_LIMIT_WINDOW_MS`) in addition
    to the existing auth-route limit.
- Added a "Skip to content" link to the web layout and an accessibility test for labelled
  navigation, main content and the theme toggle.
- Added tests for rate-limit responses and for the AI-route limit.

## Why this design

"Hardening" means checking the edges: repeated requests, slow or failing tests and people who
navigate with a keyboard. These are small changes, but they stop three common problems:

1. a test that sometimes passes and sometimes fails hides real regressions;
2. an unlimited or badly reported rate limit can be bypassed or confuse API clients;
3. a skip link lets keyboard and screen-reader users jump past the navigation on every page.

Rate limits stay in memory on purpose. This is a local-first demo with one API instance; a
multi-instance deployment would replace the map with shared storage (for example Redis).

## How it works

```text
npm run test:all
  -> typecheck + Jest (Node, web, Expo)
  -> Maven tests (Java)
  -> pytest (Python)
  -> flutter analyze + flutter test

Request -> rateLimit -> allowed: continue to route
                     -> over limit: 429 + Retry-After, no handler call

Keyboard user -> Tab -> Skip to content -> #main-content -> page content
```

## Security and accessibility checklist

| Check                | Result in this phase                                                      |
| -------------------- | ------------------------------------------------------------------------- |
| Passwords and tokens | argon2id, RS256 and refresh rotation remain covered by the Phase 5 tests  |
| Authorization        | Owner/role tests remain green in Node, Java, Python and web               |
| Input validation     | Zod, Bean Validation and Pydantic boundaries still reject bad payloads    |
| Rate limiting        | Auth and AI routes are tested; AI returns `429` with `Retry-After`        |
| Error responses      | Central handler returns stable codes and no stack traces                  |
| Logging              | Structured logs keep request ids and omit secrets                         |
| Accessibility        | Skip link, labelled nav/button and existing role-based UI assertions pass |
| Performance          | Bounded paginated queries and bounded rate-limit memory are tested        |
| Cloud rule           | `npm run check:no-aws` still passes                                       |

## Verification

```bash
npm run test:all
npm run check
```

Expected counts after this phase: Node 60, web 57, Expo 41, Java 42, Python 26, Flutter 15.
No cloud services, mail server or push credentials are needed.

## Interview Q&A

**What is the difference between testing and hardening?** Testing finds problems; hardening
reduces the chance of problems in production. Here, tests prove behaviour and the small code
changes reduce flakiness, abuse and keyboard-navigation friction.

**Why return 429 instead of 400?** 400 means the request is malformed. 429 means the request is
valid but too frequent, so clients can read `Retry-After` and wait instead of retrying blindly.

**Why a skip link instead of an accessibility library?** A skip link is a tiny, standard HTML
pattern that solves a real keyboard-navigation problem. The tests use accessible roles and
names, so they check what assistive technology sees, not CSS classes.

**Why not add a distributed rate limiter?** There is one API instance in the local demo. An
in-memory map is simple and deterministic in tests; the adapter boundary can be swapped later
if the deployment grows.
