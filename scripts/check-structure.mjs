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
  "services/node-api/package.json",
  "services/node-api/tsconfig.json",
  "services/node-api/jest.config.js",
  "services/node-api/src/app.ts",
  "services/node-api/src/server.ts",
  "services/node-api/src/config/env.ts",
  "services/node-api/src/controllers/profile-controller.ts",
  "services/node-api/src/services/profile-service.ts",
  "services/node-api/src/repositories/pg-profile-repository.ts",
  "services/node-api/src/middleware/error-handler.ts",
  "services/node-api/src/middleware/require-identity.ts",
  "services/node-api/src/validators/profile.ts",
  "services/node-api/postman/CareerConnect-Node-API.postman_collection.json",
  "services/java-job-service/README.md",
  "services/java-job-service/pom.xml",
  "services/java-job-service/mvnw",
  "services/java-job-service/.mvn/wrapper/maven-wrapper.properties",
  "services/java-job-service/src/main/resources/application.yml",
  "services/java-job-service/src/main/java/com/careerconnect/jobs/JobsApplication.java",
  "services/java-job-service/src/main/java/com/careerconnect/jobs/controller/JobController.java",
  "services/java-job-service/src/main/java/com/careerconnect/jobs/entity/Job.java",
  "services/java-job-service/src/main/java/com/careerconnect/jobs/repository/JobRepository.java",
  "services/java-job-service/src/main/java/com/careerconnect/jobs/service/JobService.java",
  "services/java-job-service/src/main/java/com/careerconnect/jobs/exception/GlobalExceptionHandler.java",
  "services/python-ai-service/README.md",
  "packages/shared-types/package.json",
  "packages/shared-types/src/index.ts",
  "database/postgres/README.md",
  "database/postgres/migrations/V1__identity.sql",
  "database/postgres/migrations/V2__engagement.sql",
  "database/postgres/migrations/V3__jobs.sql",
  "database/postgres/seed/01_demo_data.sql",
  "database/postgres/setup.mjs",
  "database/postgres/verify.mjs",
  "database/mongodb/README.md",
  "database/mongodb/init/01_collections.js",
  "database/mongodb/seed/01_seed.js",
  "database/mongodb/verify.js",
  "database/mysql/README.md",
  "database/mysql/migrations/V1__learning_module.sql",
  "database/mysql/seed/01_seed.sql",
  "database/mysql/verify.mjs",
  "database/diagrams/README.md",
  "database/diagrams/erd-postgres.mmd",
  "database/diagrams/erd-mysql.mmd",
  "database/diagrams/mongo-collections.mmd",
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
  "docs/phase-02-database.md",
  "docs/phase-03-java-job-service.md",
  "docs/phase-04-node-api.md",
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
