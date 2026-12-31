import { Router } from "express";
import {
  createPresignedUpload,
  deleteAsset,
  listAssets,
  uploadAsset,
} from "../controllers/storage.controller";
import { uploadSingleFile } from "../middlewares/upload.middleware";

const storageRoutes = Router();

storageRoutes.get("/assets", listAssets);
storageRoutes.post("/presign", createPresignedUpload);
storageRoutes.post("/upload", uploadSingleFile, uploadAsset);
storageRoutes.delete("/assets/:id", deleteAsset);

export { storageRoutes };
