import type { NextFunction, Request, Response } from "express";
import { z } from "zod";
import {
  createContactInquiry,
  deleteContactInquiry,
  findContactInquiryById,
  listContactInquiries,
  updateContactInquiry,
} from "../services/inquiry.service";

const createInquirySchema = z.object({
  clientName: z.string().min(1).max(120),
  clientEmail: z.string().email().max(255),
  projectType: z.string().min(1).max(120),
  details: z.string().min(1).max(5000),
});

const updateInquirySchema = z
  .object({
    clientName: z.string().min(1).max(120).optional(),
    clientEmail: z.string().email().max(255).optional(),
    projectType: z.string().min(1).max(120).optional(),
    details: z.string().min(1).max(5000).optional(),
    isReplied: z.boolean().optional(),
    repliedAt: z.coerce.date().nullable().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided for update",
  });

export async function createInquiry(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const parsed = createInquirySchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        error: "Validation failed",
        details: parsed.error.flatten(),
      });
      return;
    }

    const inquiry = await createContactInquiry(parsed.data);
    res.status(201).json({ inquiry });
  } catch (err) {
    next(err);
  }
}

export async function listInquiries(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const rawIsReplied = req.query.isReplied;
    let isReplied: boolean | undefined;
    if (rawIsReplied === "true") isReplied = true;
    else if (rawIsReplied === "false") isReplied = false;

    const inquiries = await listContactInquiries({ isReplied });
    res.json({ inquiries });
  } catch (err) {
    next(err);
  }
}

export async function getInquiryById(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const id = String(req.params.id);
    const inquiry = await findContactInquiryById(id);

    if (!inquiry) {
      res.status(404).json({ error: "Contact inquiry not found" });
      return;
    }

    res.json({ inquiry });
  } catch (err) {
    next(err);
  }
}

export async function updateInquiry(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const id = String(req.params.id);
    const parsed = updateInquirySchema.safeParse(req.body);

    if (!parsed.success) {
      res.status(400).json({
        error: "Validation failed",
        details: parsed.error.flatten(),
      });
      return;
    }

    const existing = await findContactInquiryById(id);
    if (!existing) {
      res.status(404).json({ error: "Contact inquiry not found" });
      return;
    }

    const inquiry = await updateContactInquiry(id, parsed.data);
    res.json({ inquiry });
  } catch (err) {
    next(err);
  }
}

export async function removeInquiry(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const id = String(req.params.id);
    const existing = await findContactInquiryById(id);

    if (!existing) {
      res.status(404).json({ error: "Contact inquiry not found" });
      return;
    }

    await deleteContactInquiry(id);
    res.json({ deleted: true, id });
  } catch (err) {
    next(err);
  }
}
