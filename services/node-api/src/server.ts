import "dotenv/config";
import { Pool } from "pg";
import { createApp } from "./app";
import { loadEnv } from "./config/env";
import { createLogger } from "./middleware/logging";
import { PgAuthRepository } from "./repositories/pg-auth-repository";
import { PgNotificationRepository } from "./repositories/pg-notification-repository";
import { PgProfileRepository } from "./repositories/pg-profile-repository";
import { FileKeyProvider } from "./security/keys";
import { TokenService } from "./security/token-service";
import { NotificationService } from "./services/notification-service";

const env = loadEnv();
const logger = createLogger(env);
const pool = new Pool({ connectionString: env.databaseUrl, max: 10 });
const tokenService = new TokenService(
  env,
  new FileKeyProvider(env.JWT_PRIVATE_KEY_PATH, env.JWT_PUBLIC_KEY_PATH),
);

const profileRepository = new PgProfileRepository(pool);
const app = createApp({
  env,
  logger,
  profileRepository,
  authRepository: new PgAuthRepository(pool),
  tokenService,
  notificationService: new NotificationService({
    repository: new PgNotificationRepository(pool),
    profileRepository,
    env,
    logger,
  }),
});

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
