import { User } from "../models/User.js";
import { sendSuccess, sendError } from "../utils/apiResponse.js";
import { createError } from "../utils/createError.js";
import { generateToken, hashPassword, comparePassword } from "../utils/auth.js";

// @desc Register a new user
// @route POST /api/auth/register
// @access Public
export const register = async (req, res, next) => {
  try {
    const { 
      firstName, 
      lastName, 
      email, 
      password, 
      phone
    } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return sendError(res, "User already exists with this email", 400);
    }

    // Validate required fields
    if (!firstName || !lastName || !email || !password) {
      return sendError(res, "Please provide all required fields", 400);
    }

    // Create user
    const user = await User.create({
      firstName,
      lastName,
      email,
      password, // Will be hashed by pre-save middleware
      phone,
      authProvider: 'local'
    });

    // Generate token
    const token = generateToken(user._id);

    // Remove password from response
    const userResponse = user.toObject();
    delete userResponse.password;

    // Set cookie and send response
    res.cookie('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });

    sendSuccess(
      res,
      { user: userResponse, token },
      "User registered successfully",
      201
    );
  } catch (error) {
    next(error);
  }
};

// @desc Login user
// @route POST /api/auth/login
// @access Public
export const login = async (req, res, next) => {
  try {
    console.log('=== LOGIN DEBUG ===');
    console.log('Request body:', req.body);
    
    const { email, password } = req.body;

    // Validate input
    if (!email || !password) {
      console.log('Validation failed: missing email or password');
      return sendError(res, "Please provide email and password", 400);
    }

    console.log('Looking for user with email:', email);
    // Find user and include password for comparison
    const user = await User.findOne({ email }).select('+password');
    console.log('User found:', user ? 'Yes' : 'No');
    
    if (!user) {
      console.log('User not found');
      return sendError(res, "Invalid email or password", 401);
    }

    console.log('User details:', {
      id: user._id,
      email: user.email,
      authProvider: user.authProvider,
      hasPassword: !!user.password
    });

    // Check if user registered with social auth (no password)
    if (!user.password && user.authProvider !== 'local') {
      console.log('User has no password, auth provider:', user.authProvider);
      return sendError(res, `Please login with ${user.authProvider}`, 400);
    }

    console.log('Comparing passwords...');
    // Verify password
    const isPasswordValid = await comparePassword(password, user.password);
    console.log('Password valid:', isPasswordValid);
    
    if (!isPasswordValid) {
      console.log('Password validation failed');
      return sendError(res, "Invalid email or password", 401);
    }

    console.log('Generating token...');
    // Generate token
    const token = generateToken(user._id);

    // Remove password from response
    const userResponse = user.toObject();
    delete userResponse.password;

    console.log('Login successful, sending response');
    // Set cookie and send response
    res.cookie('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });

    sendSuccess(
      res,
      { user: userResponse, token },
      "Login successful"
    );
  } catch (error) {
    console.error('Login error:', error);
    next(error);
  }
};

// @desc Logout user
// @route POST /api/auth/logout
// @access Private
export const logout = (req, res) => {
  res.cookie('token', '', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 0
  });

  sendSuccess(res, null, "Logout successful");
};

// @desc Get current user profile
// @route GET /api/auth/me
// @access Private
export const getProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    
    if (!user) {
      return next(errorHandler(404, "User not found"));
    }

    sendSuccess(
      res,
      { user },
      "User profile retrieved successfully"
    );
  } catch (error) {
    next(error);
  }
};

// @desc Update user profile
// @route PUT /api/auth/profile
// @access Private
export const updateProfile = async (req, res, next) => {
  try {
    const { 
      firstName, 
      lastName, 
      phone,
      avatar
    } = req.body;

    const updateData = {
      ...(firstName && { firstName }),
      ...(lastName && { lastName }),
      ...(phone && { phone }),
      ...(avatar && { avatar }),
    };

    const user = await User.findByIdAndUpdate(
      req.user.id,
      updateData,
      { new: true, runValidators: true }
    );

    if (!user) {
      return next(errorHandler(404, "User not found"));
    }

    sendSuccess(
      res,
      { user },
      "Profile updated successfully"
    );
  } catch (error) {
    next(error);
  }
};

// @desc Change password
// @route PUT /api/auth/change-password
// @access Private
export const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return next(errorHandler(400, "Please provide current and new password"));
    }

    // Get user with password
    const user = await User.findById(req.user.id).select('+password');
    if (!user) {
      return next(errorHandler(404, "User not found"));
    }

    // Check if user has a password (not social auth only)
    if (!user.password) {
      return next(errorHandler(400, "Password not set for this account"));
    }

    // Verify current password
    const isCurrentPasswordValid = await comparePassword(currentPassword, user.password);
    if (!isCurrentPasswordValid) {
      return next(errorHandler(400, "Current password is incorrect"));
    }

    // Update password (will be hashed by pre-save middleware)
    user.password = newPassword;
    await user.save();

    sendSuccess(res, null, "Password changed successfully");
  } catch (error) {
    next(error);
  }
};

// @desc Add user address
// @route POST /api/auth/addresses
// @access Private
export const addAddress = async (req, res, next) => {
  try {
    const { 
      type, 
      street, 
      city, 
      state, 
      zipCode, 
      country, 
      isDefault 
    } = req.body;

    const user = await User.findById(req.user.id);
    if (!user) {
      return next(errorHandler(404, "User not found"));
    }

    // If this is set as default, make all other addresses non-default
    if (isDefault) {
      user.addresses.forEach(addr => addr.isDefault = false);
    }

    // Add new address
    user.addresses.push({
      type,
      street,
      city,
      state,
      zipCode,
      country,
      isDefault: isDefault || user.addresses.length === 0 // First address is default
    });

    await user.save();

    sendSuccess(
      res,
      { addresses: user.addresses },
      "Address added successfully",
      201
    );
  } catch (error) {
    next(error);
  }
};

// @desc Update user address
// @route PUT /api/auth/addresses/:addressId
// @access Private
export const updateAddress = async (req, res, next) => {
  try {
    const { addressId } = req.params;
    const updateData = req.body;

    const user = await User.findById(req.user.id);
    if (!user) {
      return next(errorHandler(404, "User not found"));
    }

    const address = user.addresses.id(addressId);
    if (!address) {
      return next(errorHandler(404, "Address not found"));
    }

    // If setting as default, make others non-default
    if (updateData.isDefault) {
      user.addresses.forEach(addr => addr.isDefault = false);
    }

    // Update address
    Object.assign(address, updateData);
    await user.save();

    sendSuccess(
      res,
      { addresses: user.addresses },
      "Address updated successfully"
    );
  } catch (error) {
    next(error);
  }
};

// @desc Delete user address
// @route DELETE /api/auth/addresses/:addressId
// @access Private
export const deleteAddress = async (req, res, next) => {
  try {
    const { addressId } = req.params;

    const user = await User.findById(req.user.id);
    if (!user) {
      return next(errorHandler(404, "User not found"));
    }

    const address = user.addresses.id(addressId);
    if (!address) {
      return next(errorHandler(404, "Address not found"));
    }

    // Remove address
    address.deleteOne();
    await user.save();

    sendSuccess(
      res,
      { addresses: user.addresses },
      "Address deleted successfully"
    );
  } catch (error) {
    next(error);
  }
};

// @desc Handle Google OAuth callback
// @route GET /api/auth/google/callback
// @access Public
export const googleCallback = async (req, res, next) => {
  try {
    console.log('Google OAuth callback triggered');
    console.log('User from Google:', req.user ? 'User authenticated' : 'No user');
    
    if (!req.user) {
      console.log('No user found in Google OAuth callback');
      return res.redirect(`${process.env.CLIENT_URL || 'http://localhost:5173'}/login?error=oauth_failed`);
    }

    // Generate JWT token for the user
    const token = generateToken(req.user._id);
    console.log('Generated JWT token for user:', req.user._id);

    // Set cookie
    res.cookie('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });

    console.log('Cookie set, redirecting to frontend callback');
    // Redirect to frontend OAuth callback handler
    res.redirect(`${process.env.CLIENT_URL || 'http://localhost:5173'}/auth/google/callback`);
  } catch (error) {
    console.error('Google OAuth callback error:', error);
    res.redirect(`${process.env.CLIENT_URL || 'http://localhost:5173'}/login?error=oauth_error`);
  }
};

// @desc Handle Facebook OAuth callback
// @route GET /api/auth/facebook/callback
// @access Public
export const facebookCallback = async (req, res, next) => {
  try {
    console.log('Facebook OAuth callback triggered');
    console.log('User from Facebook:', req.user ? 'User authenticated' : 'No user');
    
    if (!req.user) {
      console.log('No user found in Facebook OAuth callback');
      return res.redirect(`${process.env.CLIENT_URL || 'http://localhost:5173'}/login?error=oauth_failed`);
    }

    // Generate JWT token for the user
    const token = generateToken(req.user._id);
    console.log('Generated JWT token for user:', req.user._id);

    // Set cookie
    res.cookie('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });

    console.log('Cookie set, redirecting to frontend callback');
    // Redirect to frontend OAuth callback handler
    res.redirect(`${process.env.CLIENT_URL || 'http://localhost:5173'}/auth/facebook/callback`);
  } catch (error) {
    console.error('Facebook OAuth callback error:', error);
    res.redirect(`${process.env.CLIENT_URL || 'http://localhost:5173'}/login?error=oauth_error`);
  }
};