import type { RequestHandler } from "express";
import { ForbiddenError, UnauthorizedError } from "../errors/app-error";
import type { Role } from "../models/profile";

export function requireRole(...allowed: Role[]): RequestHandler {
  return (req, _res, next) => {
    if (!req.identity) {
      next(new UnauthorizedError());
      return;
    }
    if (!req.identity.roles.some((role) => allowed.includes(role))) {
      next(new ForbiddenError("Your role cannot perform this action"));
      return;
    }
    next();
  };
}
