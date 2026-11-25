const timeout = Number(process.env.SMOKE_TIMEOUT_MS ?? 15000);

function baseUrl(name, fallback) {
  return (process.env[name] ?? fallback).replace(/\/+$/, "");
}

const urls = {
  node: baseUrl("SMOKE_NODE_URL", "http://localhost:4000"),
  java: baseUrl("SMOKE_JAVA_URL", "http://localhost:8081"),
  python: baseUrl("SMOKE_PYTHON_URL", "http://localhost:8000"),
  web: baseUrl("SMOKE_WEB_URL", "http://localhost:8080"),
};

const checks = [
  {
    name: "Node health",
    url: `${urls.node}/health`,
    expectedText: '"status":"ok"',
  },
  {
    name: "Node JWKS",
    url: `${urls.node}/.well-known/jwks.json`,
    expectedText: '"keys"',
  },
  {
    name: "Java OpenAPI",
    url: `${urls.java}/v3/api-docs`,
    expectedText: '"openapi"',
  },
  {
    name: "Python health",
    url: `${urls.python}/health`,
    expectedText: '"status":"ok"',
  },
  {
    name: "Web home",
    url: `${urls.web}/`,
    expectedText: 'id="root"',
  },
  {
    name: "Web SPA route",
    url: `${urls.web}/jobs`,
    expectedText: 'id="root"',
  },
];

async function runCheck(check) {
  try {
    const response = await fetch(check.url, {
      signal: AbortSignal.timeout(timeout),
    });
    const body = await response.text();

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    if (!body.includes(check.expectedText)) {
      throw new Error(`missing ${check.expectedText}`);
    }

    console.log(`  ok  ${check.name}`);
    return null;
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error(`FAIL ${check.name}: ${message}`);
    return check.name;
  }
}

const failures = [];
for (const check of checks) {
  const failure = await runCheck(check);
  if (failure) failures.push(failure);
}

if (failures.length > 0) {
  console.error(`Smoke test failed (${failures.length}/${checks.length}): ${failures.join(", ")}`);
  process.exit(1);
}

console.log(`Smoke test passed (${checks.length}/${checks.length} checks).`);
