import { Router } from "express";
import type { Env } from "../config/env";
import { profileController } from "../controllers/profile-controller";
import { requireIdentity } from "../middleware/require-identity";
import { validateBody } from "../middleware/validate";
import type { ProfileRepository } from "../repositories/profile-repository";
import { ProfileService } from "../services/profile-service";
import { profilePatchSchema } from "../validators/profile";

export function profileRoutes(
  env: Pick<Env, "NODE_ENV" | "DEV_AUTH_ENABLED">,
  repository: ProfileRepository,
): Router {
  const router = Router();
  const controller = profileController(new ProfileService(repository));

  router.use(requireIdentity(env));
  router.get("/:id", controller.get);
  router.put("/:id", validateBody(profilePatchSchema), controller.replace);

  return router;
}
