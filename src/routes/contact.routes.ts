import { Router } from "express";
import { PERMISSIONS } from "../config/permissions";
import {
  createContact,
  getContactById,
  listContacts,
  updateContactStatus,
} from "../controllers/contact.controller";
import {
  authenticate,
  requirePermission,
} from "../middlewares/auth.middleware";

const contactRoutes = Router();

// Public submission endpoint
contactRoutes.post("/", createContact);

// Admin-protected management endpoints
contactRoutes.get(
  "/",
  authenticate,
  requirePermission(PERMISSIONS.CONTACTS_READ),
  listContacts
);
contactRoutes.get(
  "/:id",
  authenticate,
  requirePermission(PERMISSIONS.CONTACTS_READ),
  getContactById
);
contactRoutes.patch(
  "/:id/status",
  authenticate,
  requirePermission(PERMISSIONS.CONTACTS_WRITE),
  updateContactStatus
);

export { contactRoutes };
