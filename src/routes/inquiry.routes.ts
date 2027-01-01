import { Router } from "express";
import {
  createInquiry,
  getInquiryById,
  listInquiries,
  removeInquiry,
  updateInquiry,
} from "../controllers/inquiry.controller";

const inquiryRoutes = Router();

inquiryRoutes.post("/", createInquiry);
inquiryRoutes.get("/", listInquiries);
inquiryRoutes.get("/:id", getInquiryById);
inquiryRoutes.patch("/:id", updateInquiry);
inquiryRoutes.delete("/:id", removeInquiry);

export { inquiryRoutes };
