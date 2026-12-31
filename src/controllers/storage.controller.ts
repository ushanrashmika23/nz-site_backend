import crypto from "node:crypto";
import type { NextFunction, Request, Response } from "express";
import { z } from "zod";
import { prisma } from "../config/prisma";
import {
  createPresignedUploadUrl,
  deleteFromR2,
  getPublicUrl,
  uploadToR2,
} from "../services/r2.service";

const presignSchema = z.object({
  fileName: z.string().min(1).max(255),
  contentType: z.string().min(1).max(127),
  expiresInSeconds: z.number().int().min(60).max(3600).optional(),
});

export async function listAssets(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const assets = await prisma.mediaAsset.findMany({
      orderBy: { createdAt: "desc" },
      take: 50,
    });
    res.json({ assets });
  } catch (err) {
    next(err);
  }
}

export async function createPresignedUpload(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const parsed = presignSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        error: "Validation failed",
        details: parsed.error.flatten(),
      });
      return;
    }

    const { fileName, contentType, expiresInSeconds } = parsed.data;
    const sanitizedName = fileName.replace(/[^a-zA-Z0-9._-]/g, "_");
    const key = `uploads/${Date.now()}-${crypto.randomUUID()}-${sanitizedName}`;

    const uploadUrl = await createPresignedUploadUrl(
      key,
      contentType,
      expiresInSeconds
    );

    res.json({
      key,
      uploadUrl,
      publicUrl: getPublicUrl(key),
    });
  } catch (err) {
    next(err);
  }
}

export async function uploadAsset(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const file = req.file;
    if (!file) {
      res.status(400).json({ error: "Missing 'file' field in multipart form data" });
      return;
    }

    const sanitizedName = file.originalname.replace(/[^a-zA-Z0-9._-]/g, "_");
    const key = `uploads/${Date.now()}-${crypto.randomUUID()}-${sanitizedName}`;
    const contentType = file.mimetype || "application/octet-stream";

    await uploadToR2({
      key,
      body: file.buffer,
      contentType,
    });

    const asset = await prisma.mediaAsset.create({
      data: {
        key,
        fileName: file.originalname,
        contentType,
        size: file.size,
        url: getPublicUrl(key),
      },
    });

    res.status(201).json({ asset });
  } catch (err) {
    next(err);
  }
}

export async function deleteAsset(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const id = String(req.params.id);
    const existing = await prisma.mediaAsset.findUnique({ where: { id } });

    if (!existing) {
      res.status(404).json({ error: "Asset not found" });
      return;
    }

    await deleteFromR2(existing.key);
    await prisma.mediaAsset.delete({ where: { id } });

    res.json({ deleted: true, id });
  } catch (err) {
    next(err);
  }
}
