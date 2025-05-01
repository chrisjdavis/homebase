export class APIError extends Error {
  constructor(
    public code: string,
    message: string,
    public cause?: unknown,
    public status: number = 500
  ) {
    super(message);
    this.name = "APIError";
  }
}

export class ValidationError extends APIError {
  constructor(message: string, cause?: unknown) {
    super("BAD_REQUEST", message, cause, 400);
    this.name = "ValidationError";
  }
}

export class NotFoundError extends APIError {
  constructor(message: string) {
    super("NOT_FOUND", message, undefined, 404);
    this.name = "NotFoundError";
  }
}

export class ForbiddenError extends APIError {
  constructor(message: string) {
    super("FORBIDDEN", message, undefined, 403);
    this.name = "ForbiddenError";
  }
}

export class InternalError extends APIError {
  constructor(message: string, cause?: unknown) {
    super("INTERNAL_SERVER_ERROR", message, cause, 500);
    this.name = "InternalError";
  }
} 