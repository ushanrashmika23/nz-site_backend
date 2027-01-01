import { Router } from "express";
import { contactRoutes } from "./contact.routes";
import { healthRoutes } from "./health.routes";
import { inquiryRoutes } from "./inquiry.routes";
import { storageRoutes } from "./storage.routes";

const apiRoutes = Router();

apiRoutes.use("/health", healthRoutes);
apiRoutes.use("/storage", storageRoutes);
apiRoutes.use("/contacts", contactRoutes);
apiRoutes.use("/inquiries", inquiryRoutes);

export { apiRoutes };
