import express from "express";
import passport from "../utils/passport.js";
import {
  register,
  login,
  logout,
  getProfile,
  updateProfile,
  changePassword,
  addAddress,
  updateAddress,
  deleteAddress,
  googleCallback
} from "../controllers/authController.js";
import { authenticate } from "../middleware/authMiddleware.js";

const router = express.Router();

// Public routes
router.post("/register", register);
router.post("/login", login);
router.post("/logout", logout);

// Google OAuth routes
router.get("/google", 
  passport.authenticate("google", { scope: ["profile", "email"] })
);

router.get("/google/callback",
  passport.authenticate("google", { 
    failureRedirect: `${process.env.CLIENT_URL || 'http://localhost:5173'}/login?error=oauth_failed`,
    session: false 
  }),
  googleCallback
);

// Test endpoint to verify Google OAuth route is accessible
router.get("/google/test", (req, res) => {
  res.json({ 
    message: "Google OAuth route is accessible", 
    timestamp: new Date().toISOString(),
    config: {
      googleClientId: process.env.GOOGLE_CLIENT_ID ? 'configured' : 'missing',
      googleClientSecret: process.env.GOOGLE_CLIENT_SECRET ? 'configured' : 'missing',
      googleCallbackUrl: process.env.GOOGLE_CALLBACK_URL || 'using default',
      passportStrategies: passport._strategies ? Object.keys(passport._strategies) : 'passport not accessible'
    }
  });
});

// TODO: Facebook OAuth routes will be added when credentials are configured

// Protected routes (require authentication)
router.get("/me", authenticate, getProfile);
router.put("/profile", authenticate, updateProfile);
router.put("/change-password", authenticate, changePassword);

// Address management routes
router.post("/addresses", authenticate, addAddress);
router.put("/addresses/:addressId", authenticate, updateAddress);
router.delete("/addresses/:addressId", authenticate, deleteAddress);

export default router;