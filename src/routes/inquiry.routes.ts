import { Router } from "express";
import { PERMISSIONS } from "../config/permissions";
import {
  createInquiry,
  getInquiryById,
  listInquiries,
  removeInquiry,
  updateInquiry,
} from "../controllers/inquiry.controller";
import {
  authenticate,
  requirePermission,
} from "../middlewares/auth.middleware";

const inquiryRoutes = Router();

// Public submission endpoint
inquiryRoutes.post("/", createInquiry);

// Admin-protected management endpoints
inquiryRoutes.get(
  "/",
  authenticate,
  requirePermission(PERMISSIONS.INQUIRIES_READ),
  listInquiries
);
inquiryRoutes.get(
  "/:id",
  authenticate,
  requirePermission(PERMISSIONS.INQUIRIES_READ),
  getInquiryById
);
inquiryRoutes.patch(
  "/:id",
  authenticate,
  requirePermission(PERMISSIONS.INQUIRIES_WRITE),
  updateInquiry
);
inquiryRoutes.delete(
  "/:id",
  authenticate,
  requirePermission(PERMISSIONS.INQUIRIES_DELETE),
  removeInquiry
);

export { inquiryRoutes };
