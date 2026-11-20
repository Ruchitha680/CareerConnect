import { Router } from "express";
import type { Env } from "../config/env";
import type { AuthRepository } from "../repositories/auth-repository";
import type { ProfileRepository } from "../repositories/profile-repository";
import type { TokenService } from "../security/token-service";
import { AuthService } from "../services/auth-service";
import { authRoutes } from "./auth-routes";
import { healthRoutes } from "./health-routes";
import { jwksRoutes } from "./jwks-routes";
import { profileRoutes } from "./profile-routes";

export interface RouteDependencies {
  env: Env;
  profileRepository: ProfileRepository;
  authRepository: AuthRepository;
  tokenService: TokenService;
}

export function apiRoutes(dependencies: RouteDependencies): Router {
  const { env, tokenService } = dependencies;
  const authService = new AuthService(dependencies.authRepository, tokenService);
  const router = Router();

  router.use(jwksRoutes(tokenService));
  router.use(healthRoutes());
  router.use("/api/auth", authRoutes(env, authService, tokenService));
  router.use("/api/profiles", profileRoutes(tokenService, dependencies.profileRepository));

  return router;
}
