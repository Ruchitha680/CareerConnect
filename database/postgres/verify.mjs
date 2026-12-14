import { Client } from "pg";

function configFor(database) {
  if (process.env.DATABASE_URL) {
    const url = new URL(process.env.DATABASE_URL);
    return {
      host: url.hostname,
      port: Number(url.port || 5432),
      user: decodeURIComponent(url.username),
      password: decodeURIComponent(url.password),
      database,
    };
  }

  return {
    host: process.env.POSTGRES_HOST || "localhost",
    port: Number(process.env.POSTGRES_PORT || 5433),
    user: process.env.POSTGRES_USER || "careerconnect",
    password: process.env.POSTGRES_PASSWORD || "careerconnect_dev",
    database: process.env.POSTGRES_DB || "careerconnect",
  };
}

function check(condition, message) {
  if (!condition) throw new Error(message);
  console.log(`PASS  ${message}`);
}

async function expectFailure(client, label, sql, values, expectedCode) {
  await client.query("BEGIN");
  try {
    await client.query(sql, values);
    throw new Error(`${label} unexpectedly succeeded`);
  } catch (error) {
    if (error.code !== expectedCode)
      throw new Error(`${label}: expected ${expectedCode}, got ${error.code}`);
    console.log(`PASS  ${label} (rejected with ${expectedCode})`);
  } finally {
    await client.query("ROLLBACK");
  }
}

async function main() {
  const database =
    process.env.POSTGRES_DB ||
    (process.env.DATABASE_URL
      ? new URL(process.env.DATABASE_URL).pathname.slice(1)
      : "careerconnect");
  const client = new Client(configFor(database));
  await client.connect();

  const expectedTables = {
    identity: ["users", "credentials", "refresh_tokens", "email_tokens", "profiles", "settings"],
    engagement: ["notifications", "device_tokens", "reports", "activity_events"],
    jobs: [
      "companies",
      "recruiters",
      "jobs",
      "job_skills",
      "applications",
      "application_notes",
      "saved_jobs",
      "interviews",
      "company_reviews",
    ],
  };

  const tableRows = await client.query(`
    SELECT table_schema, table_name
    FROM information_schema.tables
    WHERE table_schema IN ('identity', 'engagement', 'jobs') AND table_type = 'BASE TABLE'
  `);

  const actual = new Set(tableRows.rows.map((row) => `${row.table_schema}.${row.table_name}`));

  for (const [schema, tables] of Object.entries(expectedTables)) {
    for (const table of tables) {
      check(actual.has(`${schema}.${table}`), `table ${schema}.${table} exists`);
    }
  }

  const foreignKeys = await client.query(`
    SELECT count(*)::int AS count
    FROM information_schema.table_constraints
    WHERE constraint_type = 'FOREIGN KEY' AND table_schema IN ('identity', 'jobs')
  `);
  check(foreignKeys.rows[0].count >= 13, "foreign keys are present");

  const indexes = await client.query(`
    SELECT indexname FROM pg_indexes
    WHERE schemaname IN ('identity', 'engagement', 'jobs')
  `);
  const indexNames = new Set(indexes.rows.map((row) => row.indexname));
  for (const name of [
    "ux_users_email",
    "ux_application_job_seeker",
    "ux_company_reviews_company_seeker",
    "ix_job_skills_skill",
    "ix_notifications_unread",
  ]) {
    check(indexNames.has(name), `index ${name} exists`);
  }

  const counts = await client.query(`
    SELECT
      (SELECT count(*)::int FROM identity.users) AS users,
      (SELECT count(*)::int FROM identity.profiles) AS profiles,
      (SELECT count(*)::int FROM jobs.companies) AS companies,
      (SELECT count(*)::int FROM jobs.jobs) AS jobs,
      (SELECT count(*)::int FROM jobs.job_skills) AS skills,
      (SELECT count(*)::int FROM jobs.applications) AS applications,
      (SELECT count(*)::int FROM jobs.interviews) AS interviews,
      (SELECT count(*)::int FROM jobs.saved_jobs) AS saved,
      (SELECT count(*)::int FROM jobs.company_reviews) AS reviews,
      (SELECT count(*)::int FROM engagement.notifications) AS notifications
  `);
  const values = counts.rows[0];
  check(values.users >= 4 && values.profiles >= 4, "demo users and profiles are seeded");
  check(
    values.companies >= 2 && values.jobs >= 6 && values.skills >= 15,
    "demo jobs and skills are seeded",
  );
  check(
    values.applications >= 5 && values.interviews >= 1 && values.saved >= 2,
    "demo applications are seeded",
  );
  check(values.reviews >= 3, "demo company reviews are seeded");
  check(values.notifications >= 3, "demo notifications are seeded");

  await expectFailure(
    client,
    "invalid role is rejected",
    "INSERT INTO identity.users (email, full_name, role) VALUES ($1, $2, $3)",
    ["bad-role@test.local", "Bad Role", "HACKER"],
    "23514",
  );
  await expectFailure(
    client,
    "duplicate email is rejected",
    "INSERT INTO identity.users (email, full_name, role) VALUES ($1, $2, $3)",
    ["SEEKER@careerconnect.local", "Duplicate", "JOB_SEEKER"],
    "23505",
  );
  await expectFailure(
    client,
    "salary range is checked",
    `INSERT INTO jobs.jobs
      (company_id, recruiter_id, title, description, location, work_mode,
       employment_type, experience_level, salary_min, salary_max)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
    [
      "20000000-0000-4000-8000-000000000001",
      "25000000-0000-4000-8000-000000000001",
      "Bad salary job",
      "Should fail",
      "Remote",
      "REMOTE",
      "FULL_TIME",
      "MID",
      90000,
      50000,
    ],
    "23514",
  );
  await expectFailure(
    client,
    "duplicate application is rejected",
    "INSERT INTO jobs.applications (job_id, seeker_id) VALUES ($1, $2)",
    ["30000000-0000-4000-8000-000000000001", "10000000-0000-4000-8000-000000000001"],
    "23505",
  );
  await expectFailure(
    client,
    "rating range is checked",
    `INSERT INTO jobs.company_reviews (company_id, seeker_id, rating, body)
     VALUES ($1, $2, $3, $4)`,
    [
      "20000000-0000-4000-8000-000000000001",
      "90000000-0000-4000-8000-000000000004",
      6,
      "Out of range rating",
    ],
    "23514",
  );

  const analytics = await client.query(`
    SELECT status, count(*)::int AS total
    FROM jobs.applications
    GROUP BY status
    ORDER BY status
  `);
  console.log("Application counts by status:");
  for (const row of analytics.rows) {
    console.log(`  ${row.status}: ${row.total}`);
  }
  check(analytics.rowCount === 5, "all five application statuses appear in analytics");

  await client.end();
  console.log("PostgreSQL verification passed.");
}

main().catch((error) => {
  console.error(`PostgreSQL verification failed: ${error.message}`);
  process.exitCode = 1;
});
