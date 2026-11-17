# GitHub Actions notes

GitHub only executes workflow files from `.github/workflows/`. That is a platform rule,
so the working CI pipeline lives there:

- `.github/workflows/ci.yml` - repository checks and compose validation
- later phases add web, Node, Java, Python and Docker jobs to the same file

This folder holds reusable workflow documentation and, in Phase 15, reusable workflow
files referenced by `.github/workflows/` via `uses: ./.github/workflows/<file>`.

## CI philosophy

- Every job must run real commands; no placeholder steps that always pass.
- A service's test job is added in the same phase as the service.
- CI must never require paid cloud credentials. Every secret is optional and only used
  for manual deployment workflows added in Phase 15/16.
