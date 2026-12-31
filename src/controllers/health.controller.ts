import type { NextFunction, Request, Response } from "express";
import { prisma } from "../config/prisma";
import { isD1Configured, queryD1 } from "../services/d1.service";

export function getHealth(_req: Request, res: Response): void {
  res.json({
    status: "ok",
    service: "nx-site-backend",
    runtime: "nodejs",
    timestamp: new Date().toISOString(),
  });
}

export async function getDatabaseHealth(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    await prisma.$queryRaw`SELECT 1`;
    let d1Status: "connected" | "not_configured" = "not_configured";

    if (isD1Configured()) {
      await queryD1("SELECT 1");
      d1Status = "connected";
    }

    res.json({
      status: "ok",
      prisma: "connected",
      cloudflareD1: d1Status,
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    next(err);
  }
}
