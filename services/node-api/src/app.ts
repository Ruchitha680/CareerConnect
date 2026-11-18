import cors from "cors";
import express, { type Express } from "express";
import helmet from "helmet";
import type { Logger } from "pino";
import type { Env } from "./config/env";
import { errorHandler, notFound } from "./middleware/error-handler";
import { createLogger, requestLogger } from "./middleware/logging";
import { requestContext } from "./middleware/request-context";
import type { ProfileRepository } from "./repositories/profile-repository";
import { apiRoutes } from "./routes";

export interface AppDependencies {
  env: Env;
  logger?: Logger;
  profileRepository: ProfileRepository;
}

export function createApp(dependencies: AppDependencies): Express {
  const { env } = dependencies;
  const logger = dependencies.logger ?? createLogger(env);
  const app = express();

  app.disable("x-powered-by");
  app.set("logger", logger);

  app.use(requestContext());
  app.use(requestLogger(logger));
  app.use(helmet());
  app.use(
    cors({
      origin: env.WEB_ORIGIN,
      methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
      allowedHeaders: ["Content-Type", "Authorization", "X-Dev-User-Id", "X-Dev-Roles"],
      exposedHeaders: ["X-Request-Id"],
    }),
  );
  app.use(express.json({ limit: "100kb" }));

  app.use(apiRoutes(env, dependencies.profileRepository));

  app.use(notFound());
  app.use(errorHandler(logger));

  return app;
}
