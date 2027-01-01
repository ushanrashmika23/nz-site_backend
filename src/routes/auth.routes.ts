import { Router } from "express";
import { getMe, login, logout } from "../controllers/auth.controller";
import { authenticate } from "../middlewares/auth.middleware";

const authRoutes = Router();

authRoutes.post("/login", login);
authRoutes.post("/logout", authenticate, logout);
authRoutes.get("/me", authenticate, getMe);

export { authRoutes };
