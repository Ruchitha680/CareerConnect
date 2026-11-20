import type { RequestHandler } from "express";
import { UnauthorizedError } from "../errors/app-error";
import type { TokenService } from "../security/token-service";
import { asyncHandler } from "../utils/async-handler";

export function requireIdentity(tokens: TokenService): RequestHandler {
  return asyncHandler(async (req, _res, next) => {
    const authorization = req.header("authorization");
    if (!authorization?.startsWith("Bearer ")) {
      next(new UnauthorizedError());
      return;
    }

    try {
      req.identity = await tokens.verifyAccessToken(authorization.slice(7).trim());
      next();
    } catch {
      next(new UnauthorizedError("Access token is invalid or expired"));
    }
  });
}
