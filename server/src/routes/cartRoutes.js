import express from "express";
import {
  getCart,
  addToCart,
  updateCartItem,
  removeFromCart,
  clearCart,
  applyCoupon,
  removeCoupon,
  validateCart,
  getCartSummary,
  updateShippingAddress
} from "../controllers/cartController.js";
import { authenticate } from "../middleware/authMiddleware.js";

const router = express.Router();

// Cart management routes (require authentication)
router.get("/", authenticate, getCart);
router.get("/summary", authenticate, getCartSummary);
router.post("/add", authenticate, addToCart);
router.put("/update", authenticate, updateCartItem);
router.delete("/remove/:productId", authenticate, removeFromCart);
router.delete("/clear", authenticate, clearCart);

// Coupon management
router.post("/apply-coupon", authenticate, applyCoupon);
router.delete("/remove-coupon/:couponCode", authenticate, removeCoupon);

// Cart validation and shipping
router.post("/validate", authenticate, validateCart);
router.put("/shipping-address", updateShippingAddress);

export default router;