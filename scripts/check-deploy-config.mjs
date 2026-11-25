import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const blueprint = readFileSync(resolve(root, "render.yaml"), "utf8");

const requiredPatterns = [
  { label: "Blueprint version", pattern: /^version: "1"$/m },
  { label: "Postgres database", pattern: /^  - name: careerconnect-postgres$/m },
  { label: "Database setup cron", pattern: /^    name: careerconnect-db-setup$/m },
  { label: "Node API service", pattern: /^    name: careerconnect-node-api$/m },
  { label: "Java job service", pattern: /^    name: careerconnect-java-jobs$/m },
  { label: "Python AI service", pattern: /^    name: careerconnect-python-ai$/m },
  { label: "Web static site", pattern: /^    name: careerconnect-web$/m },
  { label: "Node health check", pattern: /^    healthCheckPath: \/health$/m },
  { label: "Java health check", pattern: /^    healthCheckPath: \/v3\/api-docs$/m },
  { label: "Python health check", pattern: /^    healthCheckPath: \/health$/m },
  { label: "SPA rewrite", pattern: /^        destination: \/index\.html$/m },
];

const requiredDockerfiles = [
  "database/postgres/Dockerfile",
  "services/java-job-service/Dockerfile",
  "services/node-api/Dockerfile",
  "services/python-ai-service/Dockerfile",
];

const missing = requiredPatterns
  .filter(({ pattern }) => !pattern.test(blueprint))
  .map(({ label }) => label);

for (const path of requiredDockerfiles) {
  if (!blueprint.includes(`dockerfilePath: ./${path}`)) {
    missing.push(`Dockerfile reference ${path}`);
  }
}

const databaseReferences = blueprint.match(/fromDatabase:/g) ?? [];
if (databaseReferences.length < 5) {
  missing.push("at least five fromDatabase references");
}

const promptedSecrets = blueprint.match(/sync: false/g) ?? [];
if (promptedSecrets.length < 6) {
  missing.push("at least six prompted secret environment variables");
}

if (missing.length > 0) {
  console.error("Render Blueprint check failed. Missing:");
  for (const item of missing) {
    console.error(`  - ${item}`);
  }
  process.exit(1);
}

console.log("Render Blueprint check passed (6 services, 1 database).");
