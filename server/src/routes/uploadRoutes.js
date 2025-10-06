import express from "express";
import {
  upload,
  uploadSingleImage,
  uploadMultipleImages,
  uploadCategoryImage,
  deleteImage,
  getUploadSignature,
  optimizeImage
} from "../controllers/uploadController.js";
import { authenticate, adminOnly } from "../middleware/authMiddleware.js";

const router = express.Router();

// Test endpoint without authentication for debugging
router.post("/test-image", upload.single("image"), uploadSingleImage);

// Admin-only image upload routes - Protected with authentication
router.post("/image", authenticate, adminOnly, upload.single("image"), uploadSingleImage);

// Multiple images upload
router.post("/images", authenticate, adminOnly, upload.array("images", 10), uploadMultipleImages);

// Category image upload
router.post("/category-image", authenticate, adminOnly, upload.single("image"), uploadCategoryImage);

// Delete image
router.delete("/image/:publicId", authenticate, adminOnly, deleteImage);

// Get upload signature for direct uploads
router.post("/signature", authenticate, adminOnly, getUploadSignature);

// Optimize existing image
router.get("/optimize/:publicId", authenticate, adminOnly, optimizeImage);

export default router;