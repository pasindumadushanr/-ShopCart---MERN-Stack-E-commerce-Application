import express from "express";
import {
  getProducts,
  getProduct,
  getProductBySlug,
  getProductsByCategory,
  getFeaturedProducts,
  searchProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  toggleProductStatus,
  updateProductStock
} from "../controllers/productController.js";
import { authenticate, adminOnly } from "../middleware/authMiddleware.js";

const router = express.Router();

// Public routes
router.get("/", getProducts);
router.get("/featured", getFeaturedProducts);
router.get("/search", searchProducts);
router.get("/category/:categoryId", getProductsByCategory);
router.get("/slug/:slug", getProductBySlug);
router.get("/:id", getProduct);

// Admin routes - Protected with authentication and admin role
router.post("/", authenticate, adminOnly, createProduct);
router.put("/:id", authenticate, adminOnly, updateProduct);
router.delete("/:id", authenticate, adminOnly, deleteProduct);
router.patch("/:id/toggle-status", authenticate, adminOnly, toggleProductStatus);
router.patch("/:id/stock", authenticate, adminOnly, updateProductStock);

export default router;