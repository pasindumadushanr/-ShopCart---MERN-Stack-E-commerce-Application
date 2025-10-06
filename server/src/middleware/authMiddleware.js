import jwt from "jsonwebtoken";
import { User } from "../models/User.js";
import { verifyToken } from "../utils/auth.js";

// Custom error class for authentication errors
class AuthError extends Error {
  constructor(statusCode, message) {
    super(message);
    this.statusCode = statusCode;
    this.name = 'AuthError';
  }
}

// Middleware to protect routes - requires valid JWT token
export const authenticate = async (req, res, next) => {
  try {
    let token;

    // Check for token in header (Bearer token)
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }
    // Check for token in cookies
    else if (req.cookies.token) {
      token = req.cookies.token;
    }

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Access denied. No token provided"
      });
    }

    // Verify token
    let decoded;
    try {
      decoded = verifyToken(token);
    } catch (error) {
      return res.status(401).json({
        success: false,
        message: "Invalid token"
      });
    }

    if (!decoded) {
      return res.status(401).json({
        success: false,
        message: "Invalid token"
      });
    }

    // Get user from token
    const user = await User.findById(decoded.userId);
    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Token valid but user not found"
      });
    }

    // Check if user is active
    if (!user.isActive) {
      return res.status(401).json({
        success: false,
        message: "User account is deactivated"
      });
    }

    // Add user to request object
    req.user = {
      id: user._id,
      email: user.email,
      role: user.role,
      firstName: user.firstName,
      lastName: user.lastName
    };

    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        success: false,
        message: "Invalid token"
      });
    }
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: "Token expired"
      });
    }
    next(error);
  }
};

// Middleware to check if user has admin role
export const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Authentication required"
      });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Access denied. Requires ${roles.join(' or ')} role`
      });
    }

    next();
  };
};

// Middleware to check if user is admin
export const adminOnly = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: "Authentication required"
    });
  }

  if (req.user.role !== 'admin') {
    return res.status(403).json({
      success: false,
      message: "Access denied. Admin role required"
    });
  }

  next();
};

// Middleware for optional authentication (user info if available, but doesn't block if not)
export const optionalAuth = async (req, res, next) => {
  try {
    let token;

    // Check for token in header (Bearer token)
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }
    // Check for token in cookies
    else if (req.cookies.token) {
      token = req.cookies.token;
    }

    if (token) {
      try {
        // Verify token
        const decoded = verifyToken(token);
        if (decoded) {
          // Get user from token
          const user = await User.findById(decoded.userId);
          if (user && user.isActive) {
            // Add user to request object
            req.user = {
              id: user._id,
              email: user.email,
              role: user.role,
              firstName: user.firstName,
              lastName: user.lastName
            };
          }
        }
      } catch (error) {
        // Token invalid but we continue anyway since auth is optional
        console.log('Optional auth token invalid:', error.message);
      }
    }

    next();
  } catch (error) {
    next(error);
  }
};

// Middleware to require admin role
export const requireAdmin = async (req, res, next) => {
  try {
    // Check if user is authenticated (should be called after authenticate middleware)
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required'
      });
    }

    // Check if user has admin role
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Admin access required'
      });
    }

    next();
  } catch (error) {
    console.error('Admin middleware error:', error);
    next(error);
  }
};