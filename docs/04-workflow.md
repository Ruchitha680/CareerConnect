# Development workflow

## Current mode

Work happens **directly on `main`**. Nothing is committed until the project owner asks for a
commit. This keeps the history intentional and lets the owner review changes first.

## Branches (when requested)

| Branch          | Purpose                    | Example                      |
| --------------- | -------------------------- | ---------------------------- |
| `phase/NN-name` | One delivery phase         | `phase/02-database`          |
| `feat/name`     | One feature inside a phase | `feat/resume-upload`         |
| `fix/name`      | One bug fix                | `fix/refresh-token-rotation` |
| `docs/name`     | Documentation only         | `docs/testing-strategy`      |
| `chore/name`    | Tooling, dependencies      | `chore/upgrade-spring-boot`  |

Rules:

- Branch from an up-to-date `main`.
- One logical change per pull request.
- Merge into `main` only when checks pass and docs are updated.
- Use `--no-ff` merges for phase branches so the phase stays visible in history.
- Tag each completed phase: `v0.1.0`, `v0.2.0`, ... `v1.0.0`.

## Commit messages

Conventional Commits:

```text
feat(auth): add email verification endpoint
fix(tracker): keep notes when status changes
docs(phase-03): explain JPA relationships
test(jobs): cover salary filter boundaries
chore(ci): cache Maven dependencies
```

Keep the subject under 72 characters, present tense, no trailing period. Commit only code
that passes the checks.

## Before every commit

```bash
npm run check
```

Then the tests for the touched service:

| Area    | Command                                        | Phase |
| ------- | ---------------------------------------------- | ----- |
| Java    | `./mvnw verify` in `services/java-job-service` | 3+    |
| Node    | `npm test --workspace @careerconnect/node-api` | 4+    |
| Web     | `npm test --workspace @careerconnect/web`      | 6+    |
| Python  | `pytest` in `services/python-ai-service`       | 9+    |
| Mobile  | `npm test` in the app folder                   | 11+   |
| Flutter | `flutter test`                                 | 12+   |

## Definition of done

A phase is done only when all of these are true:

1. Every listed feature works against real data, with no stubs.
2. Tests cover the new behaviour and pass locally.
3. `npm run check` passes.
4. The phase teaching note explains what, why, how, and how to verify.
5. `.env.example` documents any new environment variable.
6. Demo steps are written and reproducible.
7. `main` starts cleanly and the previous features still work.
8. Roadmap status is updated.

## Review checklist

- Does the code do what the phase promised, end to end?
- Are authorization checks present on every protected route, including ownership checks?
- Are inputs validated at the boundary?
- Are errors user-safe and logs useful without leaking secrets?
- Is anything duplicated that belongs in `shared-types`?
- Are new database queries indexed and parameterized?

## Security and repository hygiene

- Never commit `.env`, keys or certificates; `.env.example` holds safe placeholders only.
- Never introduce Amazon-hosted services; `npm run check:no-aws` enforces this.
- Keep dependencies pinned through the lockfile and review upgrades.
- Do not add generated build output (`dist/`, `target/`, `.venv/`, `.dart_tool/`).
