export class DomainError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly code?: string
  ) {
    super(message);
    this.name = this.constructor.name;
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

export class NotFoundError extends DomainError {
  constructor(message: string = "Resource not found") {
    super(message, 404, "NOT_FOUND");
  }
}

export class ForbiddenError extends DomainError {
  constructor(message: string = "Forbidden: Insufficient privileges") {
    super(message, 403, "FORBIDDEN");
  }
}

export class ConflictError extends DomainError {
  constructor(message: string = "Conflict: Resource already exists") {
    super(message, 409, "CONFLICT");
  }
}

export class BadRequestError extends DomainError {
  constructor(message: string = "Bad Request") {
    super(message, 400, "BAD_REQUEST");
  }
}

export class UnauthorizedError extends DomainError {
  constructor(message: string = "Unauthorized") {
    super(message, 401, "UNAUTHORIZED");
  }
}
