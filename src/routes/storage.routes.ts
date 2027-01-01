import { Router } from "express";
import { PERMISSIONS } from "../config/permissions";
import {
  createPresignedUpload,
  deleteAsset,
  listAssets,
  uploadAsset,
} from "../controllers/storage.controller";
import {
  authenticate,
  requirePermission,
} from "../middlewares/auth.middleware";
import { uploadSingleFile } from "../middlewares/upload.middleware";

const storageRoutes = Router();

storageRoutes.use(authenticate);

storageRoutes.get(
  "/assets",
  requirePermission(PERMISSIONS.STORAGE_READ),
  listAssets
);
storageRoutes.post(
  "/presign",
  requirePermission(PERMISSIONS.STORAGE_WRITE),
  createPresignedUpload
);
storageRoutes.post(
  "/upload",
  requirePermission(PERMISSIONS.STORAGE_WRITE),
  uploadSingleFile,
  uploadAsset
);
storageRoutes.delete(
  "/assets/:id",
  requirePermission(PERMISSIONS.STORAGE_DELETE),
  deleteAsset
);

export { storageRoutes };
