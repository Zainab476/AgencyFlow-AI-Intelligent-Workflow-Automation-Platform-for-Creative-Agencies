import type { Request, Response, NextFunction } from "express";
import { logger } from "../lib/logger";

export interface ApiError extends Error {
  statusCode?: number;
  code?: string;
}

/** Creates a typed API error */
export function createError(message: string, statusCode = 500, code?: string): ApiError {
  const err: ApiError = new Error(message);
  err.statusCode = statusCode;
  if (code) err.code = code;
  return err;
}

/** Global error handler — must be registered last in app.ts */
export function globalErrorHandler(
  err: ApiError,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  const statusCode = err.statusCode ?? 500;
  const isServerError = statusCode >= 500;

  if (isServerError) {
    logger.error({ err, statusCode }, "Unhandled server error");
  }

  // Never leak stack traces in production
  const message =
    isServerError && process.env["NODE_ENV"] === "production"
      ? "Internal server error"
      : err.message;

  res.status(statusCode).json({
    error: message,
    ...(err.code ? { code: err.code } : {}),
  });
}

/** Wraps async route handlers so errors propagate to globalErrorHandler */
export function asyncHandler(
  fn: (req: Request, res: Response, next: NextFunction) => Promise<unknown>,
) {
  return (req: Request, res: Response, next: NextFunction) => {
    fn(req, res, next).catch(next);
  };
}
