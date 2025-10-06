import express from "express";
import {
  getAllOrders,
  getOrderById,
  createOrder,
  updateOrderStatus,
  cancelOrder,
  getOrdersByUser,
  getOrderStats
} from "../controllers/orderController.js";
import { authenticate, requireAdmin } from "../middleware/authMiddleware.js";

const router = express.Router();

// Public routes (none for orders)

// Protected routes (user must be authenticated)
router.get("/my-orders", authenticate, getOrdersByUser);
router.post("/", authenticate, createOrder);
router.put("/:id/cancel", authenticate, cancelOrder);

// Admin routes (require admin role) - Put specific routes before parameterized routes
router.get("/", authenticate, requireAdmin, getAllOrders);
router.get("/stats/overview", authenticate, requireAdmin, getOrderStats);
router.put("/:id/status", authenticate, requireAdmin, updateOrderStatus);

// Parameterized routes (must come after specific routes)
router.get("/:id", authenticate, getOrderById);

export default router;