import express from "express";
import {
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser,
  toggleUserStatus,
  updateUserRole,
  getUserStats
} from "../controllers/userController.js";
import { authenticate, requireAdmin } from "../middleware/authMiddleware.js";

const router = express.Router();

// All routes require admin access
router.use(authenticate, requireAdmin);

// User management routes
router.get("/", getAllUsers);
router.get("/stats", getUserStats);
router.get("/:id", getUserById);
router.put("/:id", updateUser);
router.put("/:id/status", toggleUserStatus);
router.put("/:id/role", updateUserRole);
router.delete("/:id", deleteUser);

export default router;