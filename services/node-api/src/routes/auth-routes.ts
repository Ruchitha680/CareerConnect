import { Router } from "express";
import type { Env } from "../config/env";
import { authController } from "../controllers/auth-controller";
import { rateLimit } from "../middleware/rate-limit";
import { requireIdentity } from "../middleware/require-identity";
import { validateBody } from "../middleware/validate";
import type { AuthService } from "../services/auth-service";
import type { TokenService } from "../security/token-service";
import {
  forgotPasswordSchema,
  loginSchema,
  refreshSchema,
  registerSchema,
  resetPasswordSchema,
  tokenSchema,
} from "../validators/auth";

export function authRoutes(env: Env, authService: AuthService, tokenService: TokenService): Router {
  const router = Router();
  const controller = authController(authService, env);

  router.use(rateLimit({ max: env.AUTH_RATE_LIMIT_MAX, windowMs: env.AUTH_RATE_LIMIT_WINDOW_MS }));

  router.post("/register", validateBody(registerSchema), controller.register);
  router.post("/verify-email", validateBody(tokenSchema), controller.verifyEmail);
  router.post("/login", validateBody(loginSchema), controller.login);
  router.post("/refresh", validateBody(refreshSchema), controller.refresh);
  router.post("/forgot-password", validateBody(forgotPasswordSchema), controller.forgotPassword);
  router.post("/reset-password", validateBody(resetPasswordSchema), controller.resetPassword);
  router.post("/logout", requireIdentity(tokenService), controller.logout);
  router.get("/me", requireIdentity(tokenService), controller.me);

  return router;
}
