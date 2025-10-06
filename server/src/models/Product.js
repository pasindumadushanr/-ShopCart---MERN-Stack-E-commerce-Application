import mongoose from "mongoose";

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Product name is required"],
      trim: true,
      minLength: [2, "Product name must be at least 2 characters"],
      maxLength: [100, "Product name cannot exceed 100 characters"]
    },
    slug: {
      type: String,
      unique: true,
      lowercase: true,
      trim: true
    },
    description: {
      short: {
        type: String,
        required: [true, "Short description is required"],
        maxLength: [150, "Short description cannot exceed 150 characters"]
      },
      detailed: {
        type: String,
        maxLength: [2000, "Detailed description cannot exceed 2000 characters"]
      }
    },
    // Pricing
    price: {
      original: {
        type: Number,
        required: [true, "Original price is required"],
        min: [0, "Price cannot be negative"]
      },
      discounted: {
        type: Number,
        min: [0, "Discounted price cannot be negative"]
      },
      currency: {
        type: String,
        default: "LKR"
      }
    },
    // Category relationship
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: [true, "Product category is required"]
    },
    // Product Images
    images: [{
      url: {
        type: String,
        required: true
      },
      publicId: {
        type: String, // Cloudinary public_id
        required: true
      },
      alt: {
        type: String,
        default: ""
      },
      isPrimary: {
        type: Boolean,
        default: false
      }
    }],
    // Inventory Management
    stock: {
      quantity: {
        type: Number,
        required: [true, "Stock quantity is required"],
        min: [0, "Stock cannot be negative"],
        default: 0
      },
      unit: {
        type: String,
        enum: ["piece", "kg", "g", "liter", "ml", "pack", "dozen"],
        default: "piece"
      },
      lowStockThreshold: {
        type: Number,
        default: 5
      }
    },
    // Product Status
    isActive: {
      type: Boolean,
      default: true
    },
    isAvailable: {
      type: Boolean,
      default: true
    },
    isFeatured: {
      type: Boolean,
      default: false
    },
    // Product Specifications
    specifications: [{
      name: {
        type: String,
        required: true
      },
      value: {
        type: String,
        required: true
      }
    }],
    // Nutrition Info (for food items)
    nutrition: {
      calories: Number,
      protein: Number,
      carbs: Number,
      fat: Number,
      fiber: Number,
      sugar: Number,
      sodium: Number
    },
    // Product Metrics
    ratings: {
      average: {
        type: Number,
        default: 0,
        min: 0,
        max: 5
      },
      count: {
        type: Number,
        default: 0
      }
    },
    reviews: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: "Review"
    }],
    // Sales metrics
    salesCount: {
      type: Number,
      default: 0
    },
    viewCount: {
      type: Number,
      default: 0
    },
    // SEO
    seoTitle: {
      type: String,
      maxLength: [60, "SEO title cannot exceed 60 characters"]
    },
    seoDescription: {
      type: String,
      maxLength: [160, "SEO description cannot exceed 160 characters"]
    },
    tags: [{
      type: String,
      trim: true,
      lowercase: true
    }],
    // Admin fields
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User"
    }
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
  }
);

// Virtual for calculating discount percentage
productSchema.virtual("discountPercentage").get(function() {
  if (this.price.discounted && this.price.discounted < this.price.original) {
    return Math.round(((this.price.original - this.price.discounted) / this.price.original) * 100);
  }
  return 0;
});

// Virtual for effective price (discounted or original)
productSchema.virtual("effectivePrice").get(function() {
  return this.price.discounted && this.price.discounted < this.price.original 
    ? this.price.discounted 
    : this.price.original;
});

// Virtual for primary image
productSchema.virtual("primaryImage").get(function() {
  const primary = this.images.find(img => img.isPrimary);
  return primary || (this.images.length > 0 ? this.images[0] : null);
});

// Virtual for stock status
productSchema.virtual("stockStatus").get(function() {
  if (this.stock.quantity === 0) return "out_of_stock";
  if (this.stock.quantity <= this.stock.lowStockThreshold) return "low_stock";
  return "in_stock";
});

// Pre-save middleware
productSchema.pre("save", function(next) {
  // Generate slug from name
  if (this.isModified("name") || this.isNew) {
    this.slug = this.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
  }
  
  // Set default SEO fields
  if (!this.seoTitle) {
    this.seoTitle = this.name;
  }
  if (!this.seoDescription) {
    this.seoDescription = this.description.short;
  }
  
  // Ensure only one primary image
  const primaryImages = this.images.filter(img => img.isPrimary);
  if (primaryImages.length > 1) {
    this.images.forEach((img, index) => {
      img.isPrimary = index === 0;
    });
  } else if (primaryImages.length === 0 && this.images.length > 0) {
    this.images[0].isPrimary = true;
  }
  
  next();
});

// Indexes (slug automatically indexed due to unique: true)
productSchema.index({ name: "text", "description.short": "text", "description.detailed": "text" });
productSchema.index({ category: 1 });
productSchema.index({ isActive: 1, isAvailable: 1 });
productSchema.index({ isFeatured: 1 });
productSchema.index({ "price.original": 1 });
productSchema.index({ "ratings.average": -1 });
productSchema.index({ salesCount: -1 });
productSchema.index({ createdAt: -1 });

// Static methods
productSchema.statics.getFeatured = function(limit = 10) {
  return this.find({ isActive: true, isAvailable: true, isFeatured: true })
    .populate("category")
    .sort({ salesCount: -1, createdAt: -1 })
    .limit(limit);
};

productSchema.statics.getByCategory = function(categoryId, options = {}) {
  const { page = 1, limit = 20, sort = { createdAt: -1 } } = options;
  return this.find({ 
    category: categoryId, 
    isActive: true, 
    isAvailable: true 
  })
    .populate("category")
    .sort(sort)
    .skip((page - 1) * limit)
    .limit(limit);
};

productSchema.statics.search = function(query, options = {}) {
  const { page = 1, limit = 20 } = options;
  return this.find(
    { 
      $text: { $search: query },
      isActive: true, 
      isAvailable: true 
    },
    { score: { $meta: "textScore" } }
  )
    .populate("category")
    .sort({ score: { $meta: "textScore" } })
    .skip((page - 1) * limit)
    .limit(limit);
};

// Instance methods
productSchema.methods.isInStock = function() {
  return this.stock.quantity > 0 && this.isAvailable;
};

productSchema.methods.incrementView = function() {
  this.viewCount += 1;
  return this.save();
};

productSchema.methods.updateRating = function(newRating) {
  // This will be implemented when review system is added
  const totalRating = this.ratings.average * this.ratings.count + newRating;
  this.ratings.count += 1;
  this.ratings.average = totalRating / this.ratings.count;
  return this.save();
};

export const Product = mongoose.model("Product", productSchema);