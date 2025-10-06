import { Review } from "../models/Review.js";
import { Product } from "../models/Product.js";
import { Order } from "../models/Order.js";
import { sendSuccess, sendError } from "../utils/apiResponse.js";
import { errorHandler } from "../middleware/error.js";

// @desc Create a new review
// @route POST /api/reviews
// @access Private
export const createReview = async (req, res, next) => {
  try {
    const { productId, rating, comment, title } = req.body;
    const userId = req.user._id;

    // Validate required fields
    if (!productId || !rating || !comment || !title) {
      return next(errorHandler(400, "All fields are required"));
    }

    // Check if product exists
    const product = await Product.findById(productId);
    if (!product) {
      return next(errorHandler(404, "Product not found"));
    }

    // Check if user already reviewed this product
    const existingReview = await Review.findOne({ 
      user: userId, 
      product: productId 
    });
    
    if (existingReview) {
      return next(errorHandler(400, "You have already reviewed this product"));
    }

    // Check if user purchased this product (for verified purchase badge)
    const hasPurchased = await Order.findOne({
      user: userId,
      'items.product': productId,
      status: 'delivered'
    });

    // Create review
    const review = await Review.create({
      user: userId,
      product: productId,
      rating,
      comment,
      title,
      isVerifiedPurchase: !!hasPurchased
    });

    // Populate user details
    await review.populate('user', 'firstName lastName avatar');

    sendSuccess(res, 201, "Review created successfully", review);
  } catch (error) {
    next(error);
  }
};

// @desc Get reviews for a product
// @route GET /api/reviews/product/:productId
// @access Public
export const getProductReviews = async (req, res, next) => {
  try {
    const { productId } = req.params;
    const { page = 1, limit = 10, sortBy = 'createdAt', sortOrder = 'desc' } = req.query;

    // Check if product exists
    const product = await Product.findById(productId);
    if (!product) {
      return next(errorHandler(404, "Product not found"));
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const sortOptions = {};
    sortOptions[sortBy] = sortOrder === 'desc' ? -1 : 1;

    // Get reviews with pagination
    const reviews = await Review.find({ 
      product: productId, 
      isApproved: true 
    })
      .populate('user', 'firstName lastName avatar')
      .sort(sortOptions)
      .skip(skip)
      .limit(parseInt(limit));

    // Get total count for pagination
    const totalReviews = await Review.countDocuments({ 
      product: productId, 
      isApproved: true 
    });

    // Get rating distribution
    const ratingStats = await Review.aggregate([
      {
        $match: { 
          product: productId, 
          isApproved: true 
        }
      },
      {
        $group: {
          _id: '$rating',
          count: { $sum: 1 }
        }
      },
      {
        $sort: { '_id': -1 }
      }
    ]);

    const totalPages = Math.ceil(totalReviews / parseInt(limit));

    sendSuccess(res, 200, "Reviews retrieved successfully", {
      reviews,
      pagination: {
        currentPage: parseInt(page),
        totalPages,
        totalReviews,
        hasNextPage: parseInt(page) < totalPages,
        hasPrevPage: parseInt(page) > 1
      },
      ratingStats
    });
  } catch (error) {
    next(error);
  }
};

// @desc Get user's reviews
// @route GET /api/reviews/user
// @access Private
export const getUserReviews = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const { page = 1, limit = 10 } = req.query;

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const reviews = await Review.find({ user: userId })
      .populate('product', 'name images price')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const totalReviews = await Review.countDocuments({ user: userId });
    const totalPages = Math.ceil(totalReviews / parseInt(limit));

    sendSuccess(res, 200, "User reviews retrieved successfully", {
      reviews,
      pagination: {
        currentPage: parseInt(page),
        totalPages,
        totalReviews,
        hasNextPage: parseInt(page) < totalPages,
        hasPrevPage: parseInt(page) > 1
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc Update a review
// @route PUT /api/reviews/:reviewId
// @access Private
export const updateReview = async (req, res, next) => {
  try {
    const { reviewId } = req.params;
    const { rating, comment, title } = req.body;
    const userId = req.user._id;

    // Find review and check ownership
    const review = await Review.findOne({ _id: reviewId, user: userId });
    if (!review) {
      return next(errorHandler(404, "Review not found or you don't have permission to update it"));
    }

    // Update review
    if (rating !== undefined) review.rating = rating;
    if (comment !== undefined) review.comment = comment;
    if (title !== undefined) review.title = title;

    await review.save();

    // Populate user details
    await review.populate('user', 'firstName lastName avatar');

    sendSuccess(res, 200, "Review updated successfully", review);
  } catch (error) {
    next(error);
  }
};

// @desc Delete a review
// @route DELETE /api/reviews/:reviewId
// @access Private
export const deleteReview = async (req, res, next) => {
  try {
    const { reviewId } = req.params;
    const userId = req.user._id;

    // Find review and check ownership (or admin)
    const review = await Review.findOne({ _id: reviewId, user: userId });
    if (!review) {
      return next(errorHandler(404, "Review not found or you don't have permission to delete it"));
    }

    await review.deleteOne();

    sendSuccess(res, 200, "Review deleted successfully");
  } catch (error) {
    next(error);
  }
};

// @desc Mark review as helpful
// @route PATCH /api/reviews/:reviewId/helpful
// @access Private
export const markReviewHelpful = async (req, res, next) => {
  try {
    const { reviewId } = req.params;
    const userId = req.user._id;

    // Find review
    const review = await Review.findById(reviewId);
    if (!review) {
      return next(errorHandler(404, "Review not found"));
    }

    // Prevent users from marking their own reviews as helpful
    if (review.user.toString() === userId.toString()) {
      return next(errorHandler(400, "You cannot mark your own review as helpful"));
    }

    // Increment helpful count
    review.helpfulCount += 1;
    await review.save();

    sendSuccess(res, 200, "Review marked as helpful", { 
      helpfulCount: review.helpfulCount 
    });
  } catch (error) {
    next(error);
  }
};