import express from "express";
import {
  createReview,
  getProductReviews,
  getUserReviews,
  updateReview,
  deleteReview,
  markReviewHelpful
} from "../controllers/reviewController.js";
import { authenticate } from "../middleware/authMiddleware.js";

const router = express.Router();

// Public routes
router.get("/product/:productId", getProductReviews);

// Protected routes (require authentication)
router.post("/", authenticate, createReview);
router.get("/user", authenticate, getUserReviews);
router.put("/:reviewId", authenticate, updateReview);
router.delete("/:reviewId", authenticate, deleteReview);
router.patch("/:reviewId/helpful", authenticate, markReviewHelpful);

export default router;