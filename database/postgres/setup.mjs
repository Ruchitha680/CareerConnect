import { createHash } from "node:crypto";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { Client } from "pg";

const here = import.meta.dirname;
const migrationsDir = join(here, "migrations");
const seedFile = join(here, "seed", "01_demo_data.sql");
const targetDatabase = process.env.POSTGRES_DB || "careerconnect";
const maintenanceDatabase = process.env.POSTGRES_MAINTENANCE_DB || "postgres";
const fresh = process.argv.includes("--fresh");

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
    database,
  };
}

function checksum(content) {
  return createHash("sha256").update(content).digest("hex");
}

async function createDatabaseIfMissing() {
  if (targetDatabase === maintenanceDatabase) return;

  if (!/^[A-Za-z0-9_]+$/.test(targetDatabase)) {
    throw new Error("POSTGRES_DB may only contain letters, numbers and underscores.");
  }

  const admin = new Client(configFor(maintenanceDatabase));
  await admin.connect();
  const result = await admin.query("SELECT 1 FROM pg_database WHERE datname = $1", [
    targetDatabase,
  ]);

  if (result.rowCount === 0) {
    await admin.query(`CREATE DATABASE "${targetDatabase}"`);
    console.log(`Created database ${targetDatabase}.`);
  }

  await admin.end();
}

async function main() {
  await createDatabaseIfMissing();

  const client = new Client(configFor(targetDatabase));
  await client.connect();

  if (fresh) {
    await client.query("DROP SCHEMA IF EXISTS identity, engagement, jobs CASCADE");
    await client.query("DROP TABLE IF EXISTS public._migrations");
    console.log("Removed existing domain schemas (--fresh).");
  }

  await client.query(`
    CREATE TABLE IF NOT EXISTS public._migrations (
      version text PRIMARY KEY,
      filename text NOT NULL,
      checksum text NOT NULL,
      applied_at timestamptz NOT NULL DEFAULT now()
    )
  `);

  const files = readdirSync(migrationsDir)
    .filter((file) => file.endsWith(".sql"))
    .sort();

  for (const file of files) {
    const version = file.split("__")[0];
    const content = readFileSync(join(migrationsDir, file), "utf8");
    const sum = checksum(content);
    const applied = await client.query(
      "SELECT checksum FROM public._migrations WHERE version = $1",
      [version],
    );

    if (applied.rowCount > 0) {
      if (applied.rows[0].checksum !== sum) {
        throw new Error(`Migration ${file} changed after it was applied. Create a new version.`);
      }
      console.log(`Skip ${file} (already applied).`);
      continue;
    }

    await client.query("BEGIN");
    try {
      await client.query(content);
      await client.query(
        "INSERT INTO public._migrations (version, filename, checksum) VALUES ($1, $2, $3)",
        [version, file, sum],
      );
      await client.query("COMMIT");
      console.log(`Applied ${file}.`);
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    }
  }

  const seedContent = readFileSync(seedFile, "utf8");
  const seedApplied = await client.query("SELECT 1 FROM public._migrations WHERE version = $1", [
    "seed",
  ]);

  if (seedApplied.rowCount === 0) {
    await client.query("BEGIN");
    try {
      await client.query(seedContent);
      await client.query(
        "INSERT INTO public._migrations (version, filename, checksum) VALUES ($1, $2, $3)",
        ["seed", "01_demo_data.sql", checksum(seedContent)],
      );
      await client.query("COMMIT");
      console.log("Applied demo seed data.");
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    }
  } else {
    console.log("Skip demo seed data (already applied).");
  }

  await client.end();
  console.log("PostgreSQL setup finished.");
}

main().catch((error) => {
  console.error(`PostgreSQL setup failed: ${error.message}`);
  process.exitCode = 1;
});
