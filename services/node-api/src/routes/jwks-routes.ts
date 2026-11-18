import { Router } from "express";
import type { TokenService } from "../security/token-service";

export function jwksRoutes(tokens: TokenService): Router {
  const router = Router();
  router.get("/.well-known/jwks.json", async (_req, res) => {
    res.json(await tokens.jwks());
  });
  return router;
}
