import { Router } from "express";
import type { Env } from "../config/env";
import type { AuthRepository } from "../repositories/auth-repository";
import type { ProfileRepository } from "../repositories/profile-repository";
import type { TokenService } from "../security/token-service";
import type { AiService } from "../services/ai-service";
import { AuthService } from "../services/auth-service";
import type { JavaService } from "../services/java-service";
import type { NotificationService } from "../services/notification-service";
import { aiRoutes } from "./ai-routes";
import { authRoutes } from "./auth-routes";
import { graphqlRoutes } from "./graphql-routes";
import { healthRoutes } from "./health-routes";
import { jwksRoutes } from "./jwks-routes";
import { notificationRoutes } from "./notification-routes";
import { profileRoutes } from "./profile-routes";

export interface RouteDependencies {
  env: Env;
  profileRepository: ProfileRepository;
  authRepository: AuthRepository;
  tokenService: TokenService;
  javaService: JavaService;
  aiService: AiService;
  notificationService: NotificationService;
}

export function apiRoutes(dependencies: RouteDependencies): Router {
  const { env, tokenService, javaService } = dependencies;
  const authService = new AuthService(dependencies.authRepository, tokenService);
  const router = Router();

  router.use(jwksRoutes(tokenService));
  router.use(healthRoutes());
  router.use("/api/auth", authRoutes(env, authService, tokenService));
  router.use("/api/profiles", profileRoutes(tokenService, dependencies.profileRepository));
  router.use(
    "/api/notifications",
    notificationRoutes(tokenService, dependencies.notificationService, javaService),
  );
  router.use("/api", aiRoutes(env, tokenService, dependencies.aiService));
  router.use(
    "/graphql",
    graphqlRoutes({
      profileRepository: dependencies.profileRepository,
      javaService,
      tokenService,
      notificationService: dependencies.notificationService,
    }),
  );

  return router;
}
