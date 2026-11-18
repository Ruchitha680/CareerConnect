import type { ErrorRequestHandler, RequestHandler } from "express";
import type { Logger } from "pino";
import { ZodError } from "zod";
import { AppError, BadRequestError, RouteNotFoundError } from "../errors/app-error";

export function notFound(): RequestHandler {
  return (_req, _res, next) => next(new RouteNotFoundError());
}

export function errorHandler(logger: Logger): ErrorRequestHandler {
  return (error, req, res, _next) => {
    let appError: AppError;

    if (error instanceof AppError) {
      appError = error;
    } else if (error instanceof ZodError) {
      appError = new BadRequestError("Request is invalid", error.flatten());
    } else if (error instanceof SyntaxError && "status" in error && error.status === 400) {
      appError = new BadRequestError("Request body is not valid JSON");
    } else {
      logger.error(
        {
          requestId: req.requestId,
          error: error instanceof Error ? error.message : String(error),
          stack: error instanceof Error ? error.stack : undefined,
        },
        "unhandled request error",
      );
      appError = new AppError(500, "INTERNAL_ERROR", "Something went wrong");
    }

    const body: Record<string, unknown> = {
      code: appError.code,
      message: appError.message,
      requestId: req.requestId,
    };
    if (appError.details !== undefined) {
      body.details = appError.details;
    }

    res.status(appError.status).json({ error: body });
  };
}
