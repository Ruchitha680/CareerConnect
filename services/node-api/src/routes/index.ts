import { Router } from "express";
import type { Env } from "../config/env";
import type { ProfileRepository } from "../repositories/profile-repository";
import { healthRoutes } from "./health-routes";
import { profileRoutes } from "./profile-routes";

export function apiRoutes(env: Env, repository: ProfileRepository): Router {
  const router = Router();
  router.use(healthRoutes());
  router.use("/api/profiles", profileRoutes(env, repository));
  return router;
}
