# GitHub Actions notes

GitHub only executes workflow files from `.github/workflows/`. That is a platform rule,
so the working CI pipeline lives there:

- `.github/workflows/ci.yml` - repository checks, all test suites, compose validation and image builds

This folder holds notes about the CI layout. The executable workflows live in
`.github/workflows/` because GitHub only runs files from that directory. Phase 15 adds a
`docker-build` job that builds every application image from a clean checkout.

## CI philosophy

- Every job must run real commands; no placeholder steps that always pass.
- A service's test job is added in the same phase as the service.
- CI must never require paid cloud credentials. Every secret is optional and only used
  for manual deployment workflows added in Phase 15/16.
