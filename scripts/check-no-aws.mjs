import { readdirSync, readFileSync } from "node:fs";
import { extname, join, relative, resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const selfPath = "scripts/check-no-aws.mjs";

const skipDirectories = new Set([
  ".git",
  "node_modules",
  "dist",
  "build",
  "coverage",
  "target",
  ".venv",
  "__pycache__",
  ".dart_tool",
  ".firebase",
]);

const skipFiles = new Set(["package-lock.json"]);

const textExtensions = new Set([
  ".md",
  ".txt",
  ".json",
  ".jsonc",
  ".yml",
  ".yaml",
  ".js",
  ".mjs",
  ".cjs",
  ".ts",
  ".tsx",
  ".jsx",
  ".java",
  ".py",
  ".sql",
  ".sh",
  ".properties",
  ".xml",
  ".gradle",
  ".toml",
  ".dart",
  ".example",
  ".html",
  ".css",
  ".scss",
  ".conf",
]);

const textFileNames = new Set(["Dockerfile", "Makefile"]);

const forbiddenPatterns = [
  { label: "Amazon SDK import", pattern: /@?aws-sdk\b/i },
  { label: "Amazon endpoint", pattern: /amazonaws\.com/i },
  {
    label: "Amazon credential variable",
    pattern: /AWS_ACCESS_KEY|AWS_SECRET_ACCESS_KEY|AWS_SESSION_TOKEN/,
  },
  {
    label: "Amazon service name",
    pattern: /\b(amazon web services|cloudformation|dynamodb|cloudfront)\b/i,
  },
  { label: "Object storage URI", pattern: /s3:\/\//i },
];

const findings = [];

function isTextFile(name) {
  return textExtensions.has(extname(name)) || textFileNames.has(name);
}

function scanFile(fullPath, relativePath) {
  const lines = readFileSync(fullPath, "utf8").split("\n");

  lines.forEach((line, index) => {
    for (const { label, pattern } of forbiddenPatterns) {
      if (pattern.test(line)) {
        findings.push(`${relativePath}:${index + 1} (${label})`);
      }
    }
  });
}

function walk(directory) {
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const fullPath = join(directory, entry.name);

    if (entry.isDirectory()) {
      if (!skipDirectories.has(entry.name)) {
        walk(fullPath);
      }
      continue;
    }

    const relativePath = relative(root, fullPath).split("\\").join("/");

    if (relativePath === selfPath || skipFiles.has(entry.name) || !isTextFile(entry.name)) {
      continue;
    }

    scanFile(fullPath, relativePath);
  }
}

walk(root);

if (findings.length > 0) {
  console.error("Cloud rule check failed. Remove these Amazon-hosted service references:");
  for (const finding of findings) {
    console.error(`  - ${finding}`);
  }
  process.exit(1);
}

console.log("Cloud rule check passed (no Amazon-hosted services found).");
