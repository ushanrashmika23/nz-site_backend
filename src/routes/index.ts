import { Router } from "express";
import { contactRoutes } from "./contact.routes";
import { healthRoutes } from "./health.routes";
import { storageRoutes } from "./storage.routes";

const apiRoutes = Router();

apiRoutes.use("/health", healthRoutes);
apiRoutes.use("/storage", storageRoutes);
apiRoutes.use("/contacts", contactRoutes);

export { apiRoutes };
