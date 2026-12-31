import { Router } from "express";
import {
  createContact,
  getContactById,
  listContacts,
  updateContactStatus,
} from "../controllers/contact.controller";

const contactRoutes = Router();

contactRoutes.post("/", createContact);
contactRoutes.get("/", listContacts);
contactRoutes.get("/:id", getContactById);
contactRoutes.patch("/:id/status", updateContactStatus);

export { contactRoutes };
