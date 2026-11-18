import { Router } from "express";
import { profileController } from "../controllers/profile-controller";
import type { ProfileRepository } from "../repositories/profile-repository";
import type { TokenService } from "../security/token-service";
import { ProfileService } from "../services/profile-service";
import { requireIdentity } from "../middleware/require-identity";
import { validateBody } from "../middleware/validate";
import { profilePatchSchema } from "../validators/profile";

export function profileRoutes(tokenService: TokenService, repository: ProfileRepository): Router {
  const router = Router();
  const controller = profileController(new ProfileService(repository));

  router.use(requireIdentity(tokenService));
  router.get("/:id", controller.get);
  router.put("/:id", validateBody(profilePatchSchema), controller.replace);

  return router;
}
