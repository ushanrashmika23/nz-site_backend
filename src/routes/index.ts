import { Router } from "express";
import { authRoutes } from "./auth.routes";
import { contactRoutes } from "./contact.routes";
import { healthRoutes } from "./health.routes";
import { inquiryRoutes } from "./inquiry.routes";
import { storageRoutes } from "./storage.routes";
import { userRoutes } from "./user.routes";

const apiRoutes = Router();

apiRoutes.use("/auth", authRoutes);
apiRoutes.use("/users", userRoutes);
apiRoutes.use("/health", healthRoutes);
apiRoutes.use("/storage", storageRoutes);
apiRoutes.use("/contacts", contactRoutes);
apiRoutes.use("/inquiries", inquiryRoutes);

export { apiRoutes };
