// Add this to your authController.js

// @desc Update user role (admin only)
// @route PATCH /api/auth/users/:userId/role
// @access Private/Admin
export const updateUserRole = async (req, res, next) => {
  try {
    const { userId } = req.params;
    const { role } = req.body;

    // Validate role
    if (!['user', 'admin'].includes(role)) {
      return next(errorHandler(400, "Invalid role. Must be 'user' or 'admin'"));
    }

    // Find and update user
    const user = await User.findByIdAndUpdate(
      userId,
      { role },
      { new: true, runValidators: true }
    ).select('-password');

    if (!user) {
      return next(errorHandler(404, "User not found"));
    }

    sendSuccess(
      res,
      { user },
      `User role updated to ${role} successfully`
    );
  } catch (error) {
    next(error);
  }
};