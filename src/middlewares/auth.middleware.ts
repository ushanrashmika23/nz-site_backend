import type { NextFunction, Request, Response } from "express";
import {
  ALL_PERMISSIONS,
  hasEffectivePermission,
  parsePermissions,
  type Permission,
  type UserRole,
} from "../config/permissions";
import { prisma } from "../config/prisma";
import { verifyAuthToken } from "../utils/jwt";

export interface AuthenticatedUser {
  id: string;
  username: string;
  email: string;
  role: UserRole;
  permissions: Permission[];
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthenticatedUser;
    }
  }
}

export async function authenticate(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      res.status(401).json({ error: "Missing or invalid Authorization header" });
      return;
    }

    const token = authHeader.slice(7).trim();
    if (!token) {
      res.status(401).json({ error: "Missing authentication token" });
      return;
    }

    let payload;
    try {
      payload = verifyAuthToken(token);
    } catch {
      res.status(401).json({ error: "Invalid or expired token" });
      return;
    }

    const user = await prisma.user.findUnique({
      where: { id: payload.sub },
    });

    if (!user || !user.isActive) {
      res.status(401).json({ error: "User account is inactive or not found" });
      return;
    }

    // Single-token enforcement: only the latest issued tokenVersion is valid
    if (user.tokenVersion !== payload.tokenVersion) {
      res.status(401).json({
        error: "Session expired or superseded by a newer login",
      });
      return;
    }

    const role = user.role as UserRole;
    const permissions =
      role === "SUPER_ADMIN"
        ? [...ALL_PERMISSIONS]
        : parsePermissions(user.permissions);

    req.user = {
      id: user.id,
      username: user.username,
      email: user.email,
      role,
      permissions,
    };

    next();
  } catch (err) {
    next(err);
  }
}

export function requireSuperAdmin(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  if (!req.user) {
    res.status(401).json({ error: "Authentication required" });
    return;
  }

  if (req.user.role !== "SUPER_ADMIN") {
    res.status(403).json({ error: "Super Admin access required" });
    return;
  }

  next();
}

export function requirePermission(permission: Permission) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ error: "Authentication required" });
      return;
    }

    if (!hasEffectivePermission(req.user.role, req.user.permissions, permission)) {
      res.status(403).json({
        error: "Forbidden: missing required permission",
        requiredPermission: permission,
      });
      return;
    }

    next();
  };
}
