import cors from "cors";
import express, { type Express } from "express";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import type { Logger } from "pino";
import type { Env } from "./config/env";
import { errorHandler, notFound } from "./middleware/error-handler";
import { createLogger, requestLogger } from "./middleware/logging";
import { requestContext } from "./middleware/request-context";
import type { AuthRepository } from "./repositories/auth-repository";
import type { ProfileRepository } from "./repositories/profile-repository";
import { apiRoutes } from "./routes";
import type { TokenService } from "./security/token-service";
import { AiService } from "./services/ai-service";
import { JavaService } from "./services/java-service";

export interface AppDependencies {
  env: Env;
  logger?: Logger;
  profileRepository: ProfileRepository;
  authRepository: AuthRepository;
  tokenService: TokenService;
  javaService?: JavaService;
  aiService?: AiService;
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
      credentials: true,
      methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
      allowedHeaders: ["Content-Type", "Authorization"],
      exposedHeaders: ["X-Request-Id"],
    }),
  );
  app.use(express.json({ limit: "100kb" }));
  app.use(cookieParser());

  app.use(
    apiRoutes({
      ...dependencies,
      javaService: dependencies.javaService ?? new JavaService(env.JAVA_SERVICE_URL),
      aiService:
        dependencies.aiService ?? new AiService(env.AI_SERVICE_URL, env.AI_UPLOAD_MAX_BYTES),
    }),
  );

  app.use(notFound());
  app.use(errorHandler(logger));

  return app;
}
