import type { Request, RequestHandler, Response } from "express";
import { TooManyRequestsError } from "../errors/app-error";

export interface RateLimitOptions {
  max: number;
  windowMs: number;
}

interface Bucket {
  count: number;
  resetAt: number;
}

const MAX_BUCKETS = 1000;

export function rateLimit({ max, windowMs }: RateLimitOptions): RequestHandler {
  const buckets = new Map<string, Bucket>();

  return (req: Request, res: Response, next) => {
    const key = req.ip ?? "unknown";
    const now = Date.now();

    for (const [entryKey, bucket] of buckets) {
      if (bucket.resetAt <= now) {
        buckets.delete(entryKey);
      }
    }

    const bucket = buckets.get(key);
    if (!bucket) {
      if (buckets.size >= MAX_BUCKETS) {
        const oldest = buckets.keys().next().value;
        if (oldest !== undefined) {
          buckets.delete(oldest);
        }
      }
      buckets.set(key, { count: 1, resetAt: now + windowMs });
      next();
      return;
    }

    if (bucket.count >= max) {
      res.setHeader("Retry-After", Math.ceil((bucket.resetAt - now) / 1000));
      next(new TooManyRequestsError());
      return;
    }

    bucket.count += 1;
    next();
  };
}
