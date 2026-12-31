import type { NextFunction, Request, Response } from "express";
import { env } from "../config/env";
import { logger } from "../config/logger";

export class AppError extends Error {
  constructor(
    public readonly statusCode: number,
    message: string
  ) {
    super(message);
    this.name = "AppError";
  }
}

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({ error: err.message });
    return;
  }

  logger.error("request.unhandled_error", {
    message: err instanceof Error ? err.message : String(err),
  });
  const message =
    env.NODE_ENV === "production" || !(err instanceof Error)
      ? undefined
      : err.message;

  res.status(500).json({
    error: "Internal Server Error",
    ...(message ? { message } : {}),
  });
}
