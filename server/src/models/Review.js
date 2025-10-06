import mongoose from "mongoose";

const reviewSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "User is required"]
    },
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: [true, "Product is required"]
    },
    rating: {
      type: Number,
      required: [true, "Rating is required"],
      min: [1, "Rating must be at least 1"],
      max: [5, "Rating cannot be more than 5"]
    },
    comment: {
      type: String,
      required: [true, "Comment is required"],
      trim: true,
      minLength: [10, "Comment must be at least 10 characters"],
      maxLength: [500, "Comment cannot exceed 500 characters"]
    },
    title: {
      type: String,
      required: [true, "Review title is required"],
      trim: true,
      maxLength: [100, "Title cannot exceed 100 characters"]
    },
    isVerifiedPurchase: {
      type: Boolean,
      default: false
    },
    helpfulCount: {
      type: Number,
      default: 0
    },
    isApproved: {
      type: Boolean,
      default: true // Auto-approve reviews, can be changed to false for moderation
    }
  },
  {
    timestamps: true
  }
);

// Compound index to prevent duplicate reviews from same user for same product
reviewSchema.index({ user: 1, product: 1 }, { unique: true });

// Index for better query performance
reviewSchema.index({ product: 1, isApproved: 1 });
reviewSchema.index({ user: 1 });

// Virtual populate for user details
reviewSchema.virtual('userDetails', {
  ref: 'User',
  localField: 'user',
  foreignField: '_id',
  justOne: true
});

// Ensure virtual fields are serialized
reviewSchema.set('toJSON', { virtuals: true });
reviewSchema.set('toObject', { virtuals: true });

// Update product rating when review is saved
reviewSchema.post('save', async function() {
  await this.constructor.updateProductRating(this.product);
});

// Update product rating when review is deleted
reviewSchema.post('deleteOne', { document: true }, async function() {
  await this.constructor.updateProductRating(this.product);
});

// Static method to update product rating
reviewSchema.statics.updateProductRating = async function(productId) {
  const stats = await this.aggregate([
    {
      $match: { 
        product: productId,
        isApproved: true 
      }
    },
    {
      $group: {
        _id: null,
        averageRating: { $avg: '$rating' },
        totalReviews: { $sum: 1 }
      }
    }
  ]);

  const Product = mongoose.model('Product');
  
  if (stats.length > 0) {
    await Product.findByIdAndUpdate(productId, {
      rating: Math.round(stats[0].averageRating * 10) / 10, // Round to 1 decimal
      reviews: stats[0].totalReviews
    });
  } else {
    await Product.findByIdAndUpdate(productId, {
      rating: 0,
      reviews: 0
    });
  }
};

// Create the model
const Review = mongoose.model("Review", reviewSchema);

export { Review };