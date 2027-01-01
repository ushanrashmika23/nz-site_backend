import bcrypt from "bcryptjs";
import type { NextFunction, Request, Response } from "express";
import { z } from "zod";
import {
  ALL_PERMISSIONS,
  parsePermissions,
  serializePermissions,
  USER_ROLES,
  type Permission,
  type UserRole,
} from "../config/permissions";
import { prisma } from "../config/prisma";

const permissionEnum = z.enum(
  ALL_PERMISSIONS as [Permission, ...Permission[]]
);

const createUserSchema = z.object({
  username: z.string().min(3).max(60),
  email: z.string().email().max(255),
  password: z.string().min(8).max(128),
  role: z.enum(USER_ROLES).default("ADMIN"),
  permissions: z.array(permissionEnum).default([]),
});

const updatePermissionsSchema = z.object({
  permissions: z.array(permissionEnum),
});

const updateStatusSchema = z.object({
  isActive: z.boolean(),
});

function formatUser(user: {
  id: string;
  username: string;
  email: string;
  role: string;
  permissions: string;
  isActive: boolean;
  lastLoginAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}) {
  const role = user.role as UserRole;
  return {
    id: user.id,
    username: user.username,
    email: user.email,
    role,
    permissions:
      role === "SUPER_ADMIN"
        ? [...ALL_PERMISSIONS]
        : parsePermissions(user.permissions),
    isActive: user.isActive,
    lastLoginAt: user.lastLoginAt,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}

export async function createUser(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const parsed = createUserSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        error: "Validation failed",
        details: parsed.error.flatten(),
      });
      return;
    }

    const username = parsed.data.username.trim();
    const email = parsed.data.email.trim().toLowerCase();

    const existing = await prisma.user.findFirst({
      where: { OR: [{ username }, { email }] },
    });
    if (existing) {
      res.status(409).json({ error: "Username or email already exists" });
      return;
    }

    const passwordHash = await bcrypt.hash(parsed.data.password, 10);
    const permissionsJson =
      parsed.data.role === "SUPER_ADMIN"
        ? serializePermissions([...ALL_PERMISSIONS])
        : serializePermissions(parsed.data.permissions);

    const user = await prisma.user.create({
      data: {
        username,
        email,
        passwordHash,
        role: parsed.data.role,
        permissions: permissionsJson,
      },
    });

    res.status(201).json({ user: formatUser(user) });
  } catch (err) {
    next(err);
  }
}

export async function listUsers(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const users = await prisma.user.findMany({
      orderBy: { createdAt: "desc" },
    });
    res.json({ users: users.map(formatUser) });
  } catch (err) {
    next(err);
  }
}

export async function getUserById(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const id = String(req.params.id);
    const user = await prisma.user.findUnique({ where: { id } });

    if (!user) {
      res.status(404).json({ error: "User not found" });
      return;
    }

    res.json({ user: formatUser(user) });
  } catch (err) {
    next(err);
  }
}

export async function updateUserPermissions(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const id = String(req.params.id);
    const parsed = updatePermissionsSchema.safeParse(req.body);

    if (!parsed.success) {
      res.status(400).json({
        error: "Validation failed",
        details: parsed.error.flatten(),
      });
      return;
    }

    const existing = await prisma.user.findUnique({ where: { id } });
    if (!existing) {
      res.status(404).json({ error: "User not found" });
      return;
    }

    if (existing.role === "SUPER_ADMIN") {
      res.status(400).json({
        error: "SUPER_ADMIN already has full permissions across the entire site",
      });
      return;
    }

    const updated = await prisma.user.update({
      where: { id },
      data: { permissions: serializePermissions(parsed.data.permissions) },
    });

    res.json({ user: formatUser(updated) });
  } catch (err) {
    next(err);
  }
}

export async function updateUserStatus(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const id = String(req.params.id);
    const parsed = updateStatusSchema.safeParse(req.body);

    if (!parsed.success) {
      res.status(400).json({
        error: "Validation failed",
        details: parsed.error.flatten(),
      });
      return;
    }

    if (req.user?.id === id && !parsed.data.isActive) {
      res.status(400).json({ error: "Cannot deactivate your own account" });
      return;
    }

    const existing = await prisma.user.findUnique({ where: { id } });
    if (!existing) {
      res.status(404).json({ error: "User not found" });
      return;
    }

    const updated = await prisma.user.update({
      where: { id },
      data: {
        isActive: parsed.data.isActive,
        // Revoke active token immediately when deactivating
        ...(parsed.data.isActive ? {} : { tokenVersion: { increment: 1 } }),
      },
    });

    res.json({ user: formatUser(updated) });
  } catch (err) {
    next(err);
  }
}

export async function deleteUser(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const id = String(req.params.id);
    if (req.user?.id === id) {
      res.status(400).json({ error: "Cannot delete your own account" });
      return;
    }

    const existing = await prisma.user.findUnique({ where: { id } });
    if (!existing) {
      res.status(404).json({ error: "User not found" });
      return;
    }

    await prisma.user.delete({ where: { id } });
    res.json({ deleted: true, id });
  } catch (err) {
    next(err);
  }
}
