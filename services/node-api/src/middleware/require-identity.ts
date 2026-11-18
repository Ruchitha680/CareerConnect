import type { RequestHandler } from "express";
import { UnauthorizedError } from "../errors/app-error";
import type { Role } from "../models/profile";
import type { Env } from "../config/env";
import { ROLES } from "../models/profile";

const USER_ID_HEADER = "x-dev-user-id";
const ROLES_HEADER = "x-dev-roles";
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function parseRoles(value: string | undefined): Role[] {
  if (!value) {
    return [];
  }
  const roles = value
    .split(",")
    .map((role) => role.trim())
    .filter((role): role is Role => ROLES.some((candidate) => candidate === role));
  return [...new Set(roles)];
}

/**
 * Temporary local-development identity. Phase 5 replaces this with RS256 JWT verification
 * without changing any controller, service or repository.
 */
export function requireIdentity(env: Pick<Env, "NODE_ENV" | "DEV_AUTH_ENABLED">): RequestHandler {
  const devIdentityEnabled = env.NODE_ENV !== "production" && env.DEV_AUTH_ENABLED === "true";

  return (req, _res, next) => {
    const userId = req.header(USER_ID_HEADER);
    if (devIdentityEnabled && userId && UUID_PATTERN.test(userId)) {
      req.identity = { userId, roles: parseRoles(req.header(ROLES_HEADER)) };
      next();
      return;
    }
    next(new UnauthorizedError("Authentication is required"));
  };
}
