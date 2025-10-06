import { User } from "../models/User.js";
import { Order } from "../models/Order.js";
import { sendSuccess, sendError } from "../utils/apiResponse.js";
import mongoose from "mongoose";

// @desc Get all users with pagination and filtering
// @route GET /api/users
// @access Private/Admin
export const getAllUsers = async (req, res, next) => {
  try {
    const {
      page = 1,
      limit = 10,
      role,
      status,
      sortBy = 'createdAt',
      sortOrder = 'desc',
      search
    } = req.query;

    // Build filter query
    const filter = {};
    if (role && role !== 'all') {
      filter.role = role;
    }
    if (status === 'active') {
      filter.isActive = true;
    } else if (status === 'inactive') {
      filter.isActive = false;
    } else if (status === 'verified') {
      filter.isVerified = true;
    } else if (status === 'unverified') {
      filter.isVerified = false;
    }

    // Search in name or email
    if (search) {
      const searchRegex = new RegExp(search, 'i');
      filter.$or = [
        { firstName: searchRegex },
        { lastName: searchRegex },
        { email: searchRegex }
      ];
    }

    // Calculate pagination
    const skip = (page - 1) * limit;
    const sortOptions = { [sortBy]: sortOrder === 'desc' ? -1 : 1 };

    // Get users (exclude password)
    const users = await User.find(filter)
      .select('-password -__v')
      .sort(sortOptions)
      .limit(parseInt(limit))
      .skip(skip)
      .lean();

    // Get total count for pagination
    const totalUsers = await User.countDocuments(filter);
    const totalPages = Math.ceil(totalUsers / limit);

    // Add order statistics for each user
    const usersWithStats = await Promise.all(
      users.map(async (user) => {
        const orderStats = await Order.aggregate([
          { $match: { user: user._id } },
          {
            $group: {
              _id: null,
              orderCount: { $sum: 1 },
              totalSpent: { $sum: '$pricing.totalAmount' }
            }
          }
        ]);

        return {
          ...user,
          orderCount: orderStats[0]?.orderCount || 0,
          totalSpent: orderStats[0]?.totalSpent || 0
        };
      })
    );

    sendSuccess(res, {
      users: usersWithStats,
      pagination: {
        currentPage: parseInt(page),
        totalPages,
        totalUsers,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1
      }
    }, 'Users retrieved successfully');

  } catch (error) {
    console.error('Get all users error:', error);
    sendError(res, 'Failed to retrieve users', 500);
  }
};

// @desc Get user by ID
// @route GET /api/users/:id
// @access Private/Admin
export const getUserById = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return sendError(res, 'Invalid user ID', 400);
    }

    const user = await User.findById(id)
      .select('-password -__v')
      .lean();

    if (!user) {
      return sendError(res, 'User not found', 404);
    }

    // Get user's order statistics
    const orderStats = await Order.aggregate([
      { $match: { user: new mongoose.Types.ObjectId(id) } },
      {
        $group: {
          _id: null,
          orderCount: { $sum: 1 },
          totalSpent: { $sum: '$pricing.totalAmount' }
        }
      }
    ]);

    // Get recent orders
    const recentOrders = await Order.find({ user: id })
      .select('orderNumber status pricing.totalAmount createdAt')
      .sort({ createdAt: -1 })
      .limit(5)
      .lean();

    const userWithStats = {
      ...user,
      orderCount: orderStats[0]?.orderCount || 0,
      totalSpent: orderStats[0]?.totalSpent || 0,
      recentOrders
    };

    sendSuccess(res, userWithStats, 'User retrieved successfully');

  } catch (error) {
    console.error('Get user by ID error:', error);
    sendError(res, 'Failed to retrieve user', 500);
  }
};

// @desc Update user details
// @route PUT /api/users/:id
// @access Private/Admin
export const updateUser = async (req, res, next) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return sendError(res, 'Invalid user ID', 400);
    }

    // Remove sensitive fields that shouldn't be updated via this endpoint
    delete updateData.password;
    delete updateData.role;
    delete updateData._id;
    delete updateData.__v;

    const user = await User.findByIdAndUpdate(
      id,
      { $set: updateData },
      { new: true, runValidators: true }
    ).select('-password -__v');

    if (!user) {
      return sendError(res, 'User not found', 404);
    }

    sendSuccess(res, user, 'User updated successfully');

  } catch (error) {
    console.error('Update user error:', error);
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(e => e.message);
      return sendError(res, errors.join(', '), 400);
    }
    sendError(res, 'Failed to update user', 500);
  }
};

// @desc Delete user
// @route DELETE /api/users/:id
// @access Private/Admin
export const deleteUser = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return sendError(res, 'Invalid user ID', 400);
    }

    // Check if user exists
    const user = await User.findById(id);
    if (!user) {
      return sendError(res, 'User not found', 404);
    }

    // Prevent deleting admin users (safety measure)
    if (user.role === 'admin') {
      return sendError(res, 'Cannot delete admin users', 403);
    }

    // Prevent deleting the current admin
    if (user._id.toString() === req.user._id.toString()) {
      return sendError(res, 'Cannot delete your own account', 403);
    }

    // Check if user has orders
    const hasOrders = await Order.exists({ user: id });
    if (hasOrders) {
      // Instead of deleting, deactivate the user to preserve order history
      user.isActive = false;
      user.deletedAt = new Date();
      await user.save();
      
      sendSuccess(res, { message: 'User deactivated successfully' }, 'User has existing orders, account deactivated instead of deleted');
    } else {
      // Safe to delete user with no orders
      await User.findByIdAndDelete(id);
      sendSuccess(res, { message: 'User deleted successfully' }, 'User deleted successfully');
    }

  } catch (error) {
    console.error('Delete user error:', error);
    sendError(res, 'Failed to delete user', 500);
  }
};

// @desc Toggle user active status
// @route PUT /api/users/:id/status
// @access Private/Admin
export const toggleUserStatus = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return sendError(res, 'Invalid user ID', 400);
    }

    const user = await User.findById(id);
    if (!user) {
      return sendError(res, 'User not found', 404);
    }

    // Prevent deactivating the current admin
    if (user._id.toString() === req.user._id.toString()) {
      return sendError(res, 'Cannot change your own account status', 403);
    }

    // Toggle status
    user.isActive = !user.isActive;
    await user.save();

    // Remove password from response
    const userResponse = user.toObject();
    delete userResponse.password;

    sendSuccess(res, userResponse, `User ${user.isActive ? 'activated' : 'deactivated'} successfully`);

  } catch (error) {
    console.error('Toggle user status error:', error);
    sendError(res, 'Failed to update user status', 500);
  }
};

// @desc Update user role
// @route PUT /api/users/:id/role
// @access Private/Admin
export const updateUserRole = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { role } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return sendError(res, 'Invalid user ID', 400);
    }

    if (!role || !['user', 'admin'].includes(role)) {
      return sendError(res, 'Invalid role. Must be "user" or "admin"', 400);
    }

    const user = await User.findById(id);
    if (!user) {
      return sendError(res, 'User not found', 404);
    }

    // Prevent changing own role (safety measure)
    if (user._id.toString() === req.user._id.toString()) {
      return sendError(res, 'Cannot change your own role', 403);
    }

    // Update role
    user.role = role;
    await user.save();

    // Remove password from response
    const userResponse = user.toObject();
    delete userResponse.password;

    sendSuccess(res, userResponse, `User role updated to ${role}`);

  } catch (error) {
    console.error('Update user role error:', error);
    sendError(res, 'Failed to update user role', 500);
  }
};

// @desc Get user statistics
// @route GET /api/users/stats
// @access Private/Admin
export const getUserStats = async (req, res, next) => {
  try {
    // Get total counts
    const totalUsers = await User.countDocuments();
    const activeUsers = await User.countDocuments({ isActive: true });
    const verifiedUsers = await User.countDocuments({ isVerified: true });
    const adminUsers = await User.countDocuments({ role: 'admin' });

    // Get new registrations this month
    const startOfMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
    const newUsersThisMonth = await User.countDocuments({
      createdAt: { $gte: startOfMonth }
    });

    // Get user registration trend (last 7 days)
    const registrationTrend = await User.aggregate([
      {
        $match: {
          createdAt: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) }
        }
      },
      {
        $group: {
          _id: {
            $dateToString: { format: '%Y-%m-%d', date: '$createdAt' }
          },
          count: { $sum: 1 }
        }
      },
      { $sort: { '_id': 1 } }
    ]);

    // Get top customers by spending
    const topCustomers = await User.aggregate([
      {
        $lookup: {
          from: 'orders',
          localField: '_id',
          foreignField: 'user',
          as: 'orders'
        }
      },
      {
        $addFields: {
          totalSpent: { $sum: '$orders.pricing.totalAmount' },
          orderCount: { $size: '$orders' }
        }
      },
      {
        $match: { totalSpent: { $gt: 0 } }
      },
      {
        $project: {
          firstName: 1,
          lastName: 1,
          email: 1,
          totalSpent: 1,
          orderCount: 1
        }
      },
      { $sort: { totalSpent: -1 } },
      { $limit: 5 }
    ]);

    const stats = {
      overview: {
        total: totalUsers,
        active: activeUsers,
        verified: verifiedUsers,
        admins: adminUsers,
        newThisMonth: newUsersThisMonth
      },
      registrationTrend,
      topCustomers
    };

    sendSuccess(res, stats, 'User statistics retrieved successfully');

  } catch (error) {
    console.error('Get user stats error:', error);
    sendError(res, 'Failed to retrieve user statistics', 500);
  }
};