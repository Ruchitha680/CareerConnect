import "dotenv/config";
import { Pool } from "pg";
import { createApp } from "./app";
import { loadEnv } from "./config/env";
import { createLogger } from "./middleware/logging";
import { PgProfileRepository } from "./repositories/pg-profile-repository";

const env = loadEnv();
const logger = createLogger(env);
const pool = new Pool({ connectionString: env.databaseUrl, max: 10 });
const app = createApp({ env, logger, profileRepository: new PgProfileRepository(pool) });

const server = app.listen(env.NODE_API_PORT, () => {
  logger.info({ port: env.NODE_API_PORT }, "node api listening");
});

for (const signal of ["SIGINT", "SIGTERM"] as const) {
  process.on(signal, () => {
    server.close(() => {
      void pool.end().then(() => {
        logger.info("node api stopped");
        process.exit(0);
      });
    });
  });
}
