import bcrypt from "bcryptjs";
import type { NextFunction, Request, Response } from "express";
import { z } from "zod";
import {
  ALL_PERMISSIONS,
  parsePermissions,
  type UserRole,
} from "../config/permissions";
import { prisma } from "../config/prisma";
import { signAuthToken } from "../utils/jwt";

const loginSchema = z
  .object({
    identifier: z.string().min(1).optional(),
    username: z.string().min(1).optional(),
    email: z.string().email().optional(),
    password: z.string().min(1),
  })
  .refine((data) => Boolean(data.identifier || data.username || data.email), {
    message: "Provide identifier, username, or email",
  });

export async function login(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        error: "Validation failed",
        details: parsed.error.flatten(),
      });
      return;
    }

    const loginValue = (
      parsed.data.identifier ??
      parsed.data.username ??
      parsed.data.email ??
      ""
    ).trim();

    const user = await prisma.user.findFirst({
      where: {
        OR: [{ username: loginValue }, { email: loginValue.toLowerCase() }],
      },
    });

    if (!user) {
      res.status(401).json({ error: "Invalid credentials" });
      return;
    }

    if (!user.isActive) {
      res.status(403).json({ error: "Account is deactivated" });
      return;
    }

    const passwordValid = await bcrypt.compare(
      parsed.data.password,
      user.passwordHash
    );
    if (!passwordValid) {
      res.status(401).json({ error: "Invalid credentials" });
      return;
    }

    // Rotate tokenVersion on every login so only this single token remains valid
    const updatedUser = await prisma.user.update({
      where: { id: user.id },
      data: {
        tokenVersion: { increment: 1 },
        lastLoginAt: new Date(),
      },
    });

    const role = updatedUser.role as UserRole;
    const token = signAuthToken({
      sub: updatedUser.id,
      role,
      tokenVersion: updatedUser.tokenVersion,
    });

    const permissions =
      role === "SUPER_ADMIN"
        ? [...ALL_PERMISSIONS]
        : parsePermissions(updatedUser.permissions);

    res.json({
      token,
      user: {
        id: updatedUser.id,
        username: updatedUser.username,
        email: updatedUser.email,
        role,
        permissions,
        isActive: updatedUser.isActive,
        lastLoginAt: updatedUser.lastLoginAt,
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function logout(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.user) {
      res.status(401).json({ error: "Authentication required" });
      return;
    }

    await prisma.user.update({
      where: { id: req.user.id },
      data: { tokenVersion: { increment: 1 } },
    });

    res.json({ loggedOut: true });
  } catch (err) {
    next(err);
  }
}

export function getMe(req: Request, res: Response): void {
  res.json({ user: req.user });
}
