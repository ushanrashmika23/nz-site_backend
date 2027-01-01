import type { NextFunction, Request, Response } from "express";
import { z } from "zod";
import { prisma } from "../config/prisma";

const createContactSchema = z.object({
  name: z.string().min(1).max(120),
  email: z.string().email().max(255),
  company: z.string().max(120).optional(),
  subject: z.string().max(200).optional(),
  message: z.string().min(1).max(5000),
});

const updateStatusSchema = z.object({
  status: z.enum(["NEW", "REVIEWED", "ARCHIVED"]),
});

export async function createContact(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const parsed = createContactSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        error: "Validation failed",
        details: parsed.error.flatten(),
      });
      return;
    }

    const submission = await prisma.contactSubmission.create({
      data: parsed.data,
    });
    res.status(201).json({ submission });
  } catch (err) {
    next(err);
  }
}

export async function listContacts(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const submissions = await prisma.contactSubmission.findMany({
      orderBy: { createdAt: "desc" },
      take: 50,
    });
    res.json({ submissions });
  } catch (err) {
    next(err);
  }
}

export async function getContactById(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const id = String(req.params.id);
    const submission = await prisma.contactSubmission.findUnique({ where: { id } });

    if (!submission) {
      res.status(404).json({ error: "Contact submission not found" });
      return;
    }

    res.json({ submission });
  } catch (err) {
    next(err);
  }
}

export async function updateContactStatus(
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

    const existing = await prisma.contactSubmission.findUnique({ where: { id } });
    if (!existing) {
      res.status(404).json({ error: "Contact submission not found" });
      return;
    }

    const submission = await prisma.contactSubmission.update({
      where: { id },
      data: { status: parsed.data.status },
    });
    res.json({ submission });
  } catch (err) {
    next(err);
  }
}
