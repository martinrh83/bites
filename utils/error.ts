export abstract class ApiError extends Error {
  constructor(
    public override message: string,
    public statusCode: number,
    public code: string,
    public errors?: Array<{ field: string; message: string }>,
  ) {
    super(message);
    this.name = this.constructor.name;
    Error.captureStackTrace(this, this.constructor);
  }
}

export class ValidationError extends ApiError {
  constructor(
    message: string,
    errors: Array<{ field: string; message: string }>,
  ) {
    super(message, 422, "VALIDATION_ERROR", errors);
  }
}

export class BadRequestError extends ApiError {
  constructor(message: string) {
    super(message, 400, "BAD_REQUEST");
  }
}

export class NotFoundError extends ApiError {
  constructor(message: string) {
    super(message, 404, "NOT_FOUND");
  }
}

export class InternalServerError extends ApiError {
  constructor(message: string) {
    super(message, 500, "INTERNAL_SERVER_ERROR");
  }
}
