export class AppError extends Error {
  readonly status: number;
  readonly code: string;
  readonly details?: unknown;

  constructor(status: number, code: string, message: string, details?: unknown) {
    super(message);
    this.name = new.target.name;
    this.status = status;
    this.code = code;
    this.details = details;
    Error.captureStackTrace?.(this, new.target);
  }
}

export class BadRequestError extends AppError {
  constructor(message = "Request is invalid", details?: unknown) {
    super(400, "VALIDATION_ERROR", message, details);
  }
}

export class UnauthorizedError extends AppError {
  constructor(message = "Authentication is required") {
    super(401, "UNAUTHENTICATED", message);
  }
}

export class ForbiddenError extends AppError {
  constructor(message = "You cannot access this resource") {
    super(403, "FORBIDDEN", message);
  }
}

export class NotFoundError extends AppError {
  constructor(message = "Resource not found") {
    super(404, "NOT_FOUND", message);
  }
}

export class RouteNotFoundError extends AppError {
  constructor(message = "Route not found") {
    super(404, "ROUTE_NOT_FOUND", message);
  }
}

export class ConflictError extends AppError {
  constructor(message = "Resource conflict", details?: unknown) {
    super(409, "CONFLICT", message, details);
  }
}

export class PayloadTooLargeError extends AppError {
  constructor(message = "The uploaded file is too large") {
    super(413, "PAYLOAD_TOO_LARGE", message);
  }
}

export class TooManyRequestsError extends AppError {
  constructor(message = "Too many requests; try again shortly") {
    super(429, "RATE_LIMITED", message);
  }
}

export class ServiceUnavailableError extends AppError {
  constructor(message = "The AI service is unavailable; please try again") {
    super(503, "UPSTREAM_UNAVAILABLE", message);
  }
}
