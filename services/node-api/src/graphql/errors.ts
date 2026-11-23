import type { GraphQLFormattedError, GraphQLError } from "graphql";
import { ZodError } from "zod";
import { AppError, BadRequestError } from "../errors/app-error";

export function formatGraphQLError(error: GraphQLError, requestId?: string): GraphQLFormattedError {
  const original = error.originalError;
  const existingExtensions = (error.extensions ?? {}) as Record<string, unknown>;
  const clientErrorCode =
    existingExtensions.code === "GRAPHQL_PARSE_FAILED" ||
    existingExtensions.code === "GRAPHQL_VALIDATION_FAILED";

  let appError: AppError;
  if (original instanceof AppError) {
    appError = original;
  } else if (original instanceof ZodError) {
    appError = new BadRequestError("Input validation failed", original.flatten());
  } else if (clientErrorCode) {
    appError = new BadRequestError(error.message);
  } else {
    appError = new AppError(500, "INTERNAL_ERROR", "Something went wrong");
  }

  const extensions: Record<string, unknown> = {
    ...existingExtensions,
    code: appError.code,
    status: appError.status,
  };
  if (requestId) {
    extensions.requestId = requestId;
  }
  if (appError.details !== undefined) {
    extensions.details = appError.details;
  }

  return {
    ...error.toJSON(),
    message: appError.message,
    extensions,
  };
}
