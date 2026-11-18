import type { RequestHandler } from "express";
import type { ZodType } from "zod";
import { BadRequestError } from "../errors/app-error";

export function validateBody<T>(schema: ZodType<T>): RequestHandler {
  return (req, _res, next) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      next(new BadRequestError("Request body is invalid", result.error.flatten()));
      return;
    }
    req.body = result.data;
    next();
  };
}
