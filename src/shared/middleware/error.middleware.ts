import { Elysia } from "elysia";
import { DomainError } from "../errors/domain-errors";

export const errorHandler = new Elysia({ name: "error-handler" })
  .onError(({ error, set }) => {
    if (error instanceof DomainError) {
      set.status = error.status;
      return {
        success: false,
        error: error.message,
        code: error.code,
      };
    }

    const err = error as any;

    // Database: Unique constraint violation (e.g. duplicate email)
    if (err.code === "23505") {
      set.status = 409;
      return {
        success: false,
        error: "Resource already exists",
        code: "CONFLICT",
      };
    }

    // Database: Foreign key violation
    if (err.code === "23503") {
      set.status = 400;
      return {
        success: false,
        error: "Reference integrity constraint violation: related record not found",
        code: "BAD_REQUEST",
      };
    }

    // Elysia Validation Errors
    if (err.name === "ValidationError" || err.status === 400) {
      set.status = 400;
      return {
        success: false,
        error: err.message || "Validation failed",
        code: "VALIDATION_ERROR",
      };
    }

    const errorMessage = err.message || "";

    // Unauthorized from JWT/Auth middleware string matches
    if (errorMessage.includes("Authorization token required") || errorMessage.includes("Invalid or expired token")) {
      set.status = 401;
      return {
        success: false,
        error: errorMessage,
        code: "UNAUTHORIZED",
      };
    }

    if (errorMessage.includes("Forbidden") || errorMessage.includes("Insufficient permissions")) {
      set.status = 403;
      return {
        success: false,
        error: errorMessage,
        code: "FORBIDDEN",
      };
    }

    // Fallback: server error
    console.error("Unhandled Application Error:", error);
    set.status = 500;
    return {
      success: false,
      error: errorMessage || "Internal Server Error",
      code: "INTERNAL_SERVER_ERROR",
    };
  });
