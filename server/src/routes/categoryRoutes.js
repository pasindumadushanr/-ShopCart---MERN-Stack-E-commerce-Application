import express from "express";
import { Category } from "../models/index.js";
import {
  getCategories,
  getCategory,
  getCategoryBySlug,
  createCategory,
  updateCategory,
  deleteCategory,
  toggleCategoryStatus,
  updateCategoryProductCount
} from "../controllers/categoryController.js";
import { authenticate, adminOnly } from "../middleware/authMiddleware.js";

const router = express.Router();

// Public routes
router.get("/", getCategories);
router.get("/simple", async (req, res) => {
  try {
    const categories = await Category.find({ isActive: true }).select('_id name slug').lean();
    res.json({ success: true, data: categories });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error fetching categories' });
  }
});
router.get("/:id", getCategory);
router.get("/slug/:slug", getCategoryBySlug);

// Admin routes - Protected with authentication and admin role
router.post("/", authenticate, adminOnly, createCategory);
router.put("/:id", authenticate, adminOnly, updateCategory);
router.delete("/:id", authenticate, adminOnly, deleteCategory);
router.patch("/:id/toggle-status", authenticate, adminOnly, toggleCategoryStatus);
router.patch("/:id/update-count", authenticate, adminOnly, updateCategoryProductCount);

export default router;