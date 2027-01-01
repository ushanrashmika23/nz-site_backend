import { Router } from "express";
import {
  createUser,
  deleteUser,
  getUserById,
  listUsers,
  updateUserPermissions,
  updateUserStatus,
} from "../controllers/user.controller";
import {
  authenticate,
  requireSuperAdmin,
} from "../middlewares/auth.middleware";

const userRoutes = Router();

userRoutes.use(authenticate, requireSuperAdmin);

userRoutes.post("/", createUser);
userRoutes.get("/", listUsers);
userRoutes.get("/:id", getUserById);
userRoutes.patch("/:id/permissions", updateUserPermissions);
userRoutes.patch("/:id/status", updateUserStatus);
userRoutes.delete("/:id", deleteUser);

export { userRoutes };
