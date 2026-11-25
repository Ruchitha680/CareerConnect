# Phase 17 — Deployment smoke tests

## What we built

- `scripts/smoke-deployment.mjs`: six small HTTP checks against a running CareerConnect stack.
- `npm run deploy:smoke`: one command that runs the checks and exits non-zero on any failure.
- `SMOKE_*` environment variables so the same script works for local Compose and Render.
- This note, plus roadmap, README, docs index and environment-template updates.

## Why this phase matters

Phase 16 defines the deployment and lists manual checks. Phase 17 turns those checks into a
repeatable command. After a deploy, one command proves that each public URL is alive and serving
the expected application before anyone tries to log in.

## Technology choices

| Choice              | Reason                                                  |
| ------------------- | ------------------------------------------------------- |
| Node built-in fetch | No new dependency; the repo already requires Node 20+   |
| Base URL variables  | Same runner works locally and on Render                 |
| Expected text       | Catches a wrong service on a port, not just an HTTP 200 |
| Per-check output    | Makes the first failing service obvious                 |
| Non-zero exit code  | Can be used by a deploy script or a future CI job       |

## How it works

| Check       | URL                      | Expected text   |
| ----------- | ------------------------ | --------------- |
| Node health | `/health`                | `"status":"ok"` |
| Node JWKS   | `/.well-known/jwks.json` | `"keys"`        |
| Java docs   | `/v3/api-docs`           | `"openapi"`     |
| Python      | `/health`                | `"status":"ok"` |
| Web home    | `/`                      | `id="root"`     |
| Web route   | `/jobs`                  | `id="root"`     |

The runner removes trailing slashes from base URLs, waits up to `SMOKE_TIMEOUT_MS`
(default 15000 ms) for each response, prints `ok` or `FAIL` for every check, and reports a
summary. Any failed check makes the command exit with code 1.

No frontend or backend code changed. The runner calls the same public URLs that the web and
mobile clients already use.

## How to run

Local stack:

```bash
npm run stack:up
npm run deploy:smoke
```

Defaults target the Docker stack: Node `4000`, Java `8081`, Python `8000` and web `8080`.
For the Vite dev server, set `SMOKE_WEB_URL=http://localhost:5173`.

Deployed stack:

```bash
SMOKE_NODE_URL=https://careerconnect-node-api.onrender.com \
SMOKE_JAVA_URL=https://careerconnect-java-jobs.onrender.com \
SMOKE_PYTHON_URL=https://careerconnect-python-ai.onrender.com \
SMOKE_WEB_URL=https://careerconnect-web.onrender.com \
npm run deploy:smoke
```

Set `SMOKE_TIMEOUT_MS=30000` when checking free Render services that may be waking from sleep.
The variables are listed in `.env.example`; export them in the shell or pass them inline.

## Verification

- `npm run check` passes.
- A local mock server returns all six expected responses and the runner reports six passes.
- A wrong response body makes that check fail with a clear message and exit code 1.

## Interview Q&A

**Q: Why not use a browser end-to-end tool?**
A: A smoke test only needs to prove that each deployed service is reachable and serving the
right app. Six HTTP checks are faster and need no browser installation.

**Q: Why check JWKS?**
A: Java and Python fetch Node's public keys at startup. If that endpoint is down, login works
on the web but other services cannot verify tokens.

**Q: Why check `/jobs` on the web app?**
A: The static host must rewrite SPA routes to `index.html`. Direct navigation to `/jobs`
proves that rewrite is deployed.

**Q: What happens on a failed check?**
A: The command prints which URL failed, continues through the remaining checks, then exits
non-zero so a release script can stop.
