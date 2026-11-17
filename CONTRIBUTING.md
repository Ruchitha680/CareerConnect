# Contributing to CareerConnect

## Working mode

This repository is currently developed **directly on `main`**. Changes are committed
only when the project owner explicitly asks for a commit. Do not create commits, tags
or branches unprompted.

When branch-based work is requested, use:

| Prefix   | Example              | Use                           |
| -------- | -------------------- | ----------------------------- |
| `phase/` | `phase/02-database`  | One branch per delivery phase |
| `feat/`  | `feat/job-filters`   | A single feature              |
| `fix/`   | `fix/token-refresh`  | A bug fix                     |
| `docs/`  | `docs/testing-notes` | Documentation only            |
| `chore/` | `chore/upgrade-deps` | Tooling and maintenance       |

## Before every commit

```bash
npm run check
```

This runs the TypeScript typecheck, structure validation, the no-cloud rule check and
the Prettier format check. Service-specific tests are added in the phase that introduces
each service and must pass too:

- Java: `./mvnw verify` (Phase 3+)
- Node: `npm test --workspace @careerconnect/node-api` (Phase 4+)
- Web: `npm test --workspace @careerconnect/web` (Phase 6+)
- Python: `pytest` (Phase 9+)

## Commit messages

Conventional Commits, one logical change per commit:

```text
feat(jobs): add salary range filter
fix(auth): reject expired refresh tokens
docs(phase-02): add ER diagram walkthrough
chore(ci): cache npm dependencies
```

## Pull requests

Use `.github/pull_request_template.md`. A pull request is ready when:

1. `npm run check` and the relevant tests pass.
2. New behaviour has tests.
3. The phase teaching note and any affected docs are updated.
4. No secrets, keys or personal data are included.
5. No Amazon-hosted services are introduced.
6. `main` still starts and demos cleanly.

## Definition of done (per phase)

- Code implements the phase scope with no fake endpoints or stubbed features.
- Tests exist at the appropriate level and pass.
- Docs explain what was built, why, and how to verify it.
- Environment variables are documented in `.env.example`.
- Demo steps are written down and reproducible.
- Roadmap status is updated in [docs/05-roadmap.md](docs/05-roadmap.md).

## Code style

- TypeScript strict mode, explicit types on public functions.
- Small functions with one responsibility; thin controllers, logic in services.
- Comments only where the reason is not obvious from the code.
- Shared domain values come from `@careerconnect/shared-types`.
- Formatting is enforced by Prettier (`npm run format`).

## Secrets

- Never commit `.env`, keys or certificates.
- Development defaults are safe placeholders; production values are set in the host.
- If a secret is ever exposed, rotate it and note the incident in the repository.
