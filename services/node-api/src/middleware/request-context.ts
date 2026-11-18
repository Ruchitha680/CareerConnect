import type { RequestHandler } from "express";
import { randomUUID } from "node:crypto";

export function requestContext(): RequestHandler {
  return (req, res, next) => {
    const requestId = randomUUID();
    req.requestId = requestId;
    res.setHeader("X-Request-Id", requestId);
    next();
  };
}
