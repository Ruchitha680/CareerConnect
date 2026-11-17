import { existsSync } from "node:fs";
import { resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");

const requiredPaths = [
  "README.md",
  "CONTRIBUTING.md",
  "package.json",
  "tsconfig.base.json",
  ".env.example",
  ".github/workflows/ci.yml",
  ".github/pull_request_template.md",
  "apps/web/README.md",
  "apps/mobile-react-native/README.md",
  "apps/mobile-flutter/README.md",
  "services/node-api/README.md",
  "services/java-job-service/README.md",
  "services/python-ai-service/README.md",
  "packages/shared-types/package.json",
  "packages/shared-types/src/index.ts",
  "database/postgres/README.md",
  "database/mongodb/README.md",
  "database/mysql/README.md",
  "database/diagrams/README.md",
  "infrastructure/docker/docker-compose.yml",
  "infrastructure/github-actions/README.md",
  "docs/README.md",
  "docs/01-architecture.md",
  "docs/02-tech-choices.md",
  "docs/03-decisions.md",
  "docs/04-workflow.md",
  "docs/05-roadmap.md",
  "docs/06-testing-and-security.md",
  "docs/phase-01-foundation.md",
  "scripts/check-structure.mjs",
  "scripts/check-no-aws.mjs",
];

const missing = requiredPaths.filter((path) => !existsSync(resolve(root, path)));

if (missing.length > 0) {
  console.error(`Structure check failed. Missing ${missing.length} path(s):`);
  for (const path of missing) {
    console.error(`  - ${path}`);
  }
  process.exit(1);
}

console.log(`Structure check passed (${requiredPaths.length} paths).`);
