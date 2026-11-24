import { Router } from "express";
import type { Env } from "../config/env";
import { aiController } from "../controllers/ai-controller";
import { rateLimit } from "../middleware/rate-limit";
import { rawMultipart } from "../middleware/raw-multipart";
import { requireIdentity } from "../middleware/require-identity";
import { requireRole } from "../middleware/require-role";
import type { TokenService } from "../security/token-service";
import type { AiService } from "../services/ai-service";

export function aiRoutes(env: Env, tokenService: TokenService, service: AiService): Router {
  const router = Router();
  const controller = aiController(service);

  router.use(rateLimit({ max: env.RATE_LIMIT_MAX, windowMs: env.RATE_LIMIT_WINDOW_MS }));
  router.use(requireIdentity(tokenService));
  router.use(requireRole("JOB_SEEKER"));

  router.post("/resumes/analyse", rawMultipart(service.uploadLimit), controller.analyseResume);
  router.get("/resumes", controller.listResumes);
  router.get("/resumes/:id", controller.getResume);
  router.get("/resumes/:id/file", controller.getResumeFile);

  router.post("/interviews/questions", controller.generateQuestions);
  router.get("/interviews", controller.listSessions);
  router.get("/interviews/:id", controller.getSession);
  router.post("/interviews/:id/answers", controller.submitAnswer);

  return router;
}
