import type { Request, RequestHandler } from "express";
import { BadRequestError } from "../errors/app-error";
import type { Env } from "../config/env";

interface Bucket {
  count: number;
  resetAt: number;
}

export function rateLimit(
  env: Pick<Env, "AUTH_RATE_LIMIT_MAX" | "AUTH_RATE_LIMIT_WINDOW_MS">,
): RequestHandler {
  const buckets = new Map<string, Bucket>();

  return (req: Request, _res, next) => {
    const key = req.ip ?? "unknown";
    const now = Date.now();
    const bucket = buckets.get(key);
    if (!bucket || bucket.resetAt <= now) {
      buckets.set(key, { count: 1, resetAt: now + env.AUTH_RATE_LIMIT_WINDOW_MS });
      next();
      return;
    }
    if (bucket.count >= env.AUTH_RATE_LIMIT_MAX) {
      next(new BadRequestError("Too many authentication attempts; try again shortly"));
      return;
    }
    bucket.count += 1;
    next();
  };
}
