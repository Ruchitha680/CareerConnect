import type { RequestHandler } from "express";
import pino, { type Logger } from "pino";
import type { Env } from "../config/env";

export function createLogger(env: Pick<Env, "LOG_LEVEL" | "NODE_ENV">): Logger {
  return pino({
    level: env.LOG_LEVEL,
    base: { service: "node-api", environment: env.NODE_ENV },
    redact: {
      paths: [
        "password",
        "*.password",
        "authorization",
        "*.authorization",
        "req.headers.authorization",
      ],
      censor: "[redacted]",
    },
  });
}

export function requestLogger(logger: Logger): RequestHandler {
  return (req, res, next) => {
    const startedAt = process.hrtime.bigint();

    res.on("finish", () => {
      const durationMs = Number(process.hrtime.bigint() - startedAt) / 1_000_000;
      logger.info(
        {
          requestId: req.requestId,
          method: req.method,
          route: req.route?.path ?? req.path,
          status: res.statusCode,
          durationMs: Math.round(durationMs * 100) / 100,
        },
        "request completed",
      );
    });

    next();
  };
}
