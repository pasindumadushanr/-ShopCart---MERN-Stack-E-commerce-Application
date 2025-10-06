import mongoose from "mongoose";

const categorySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Category name is required"],
      unique: true,
      trim: true,
      minLength: [2, "Category name must be at least 2 characters"],
      maxLength: [30, "Category name cannot exceed 30 characters"]
    },
    slug: {
      type: String,
      unique: true,
      lowercase: true,
      trim: true
    },
    description: {
      type: String,
      trim: true,
      maxLength: [200, "Description cannot exceed 200 characters"]
    },
    image: {
      url: {
        type: String,
        default: ""
      },
      publicId: {
        type: String, // Cloudinary public_id for deletion
        default: ""
      },
      alt: {
        type: String,
        default: ""
      }
    },
    // Category status
    isActive: {
      type: Boolean,
      default: true
    },
    // Display order for frontend
    sortOrder: {
      type: Number,
      default: 0
    },
    // Category metadata
    productCount: {
      type: Number,
      default: 0
    },
    // SEO fields
    seoTitle: {
      type: String,
      maxLength: [60, "SEO title cannot exceed 60 characters"]
    },
    seoDescription: {
      type: String,
      maxLength: [160, "SEO description cannot exceed 160 characters"]
    },
    // Category colors for UI theming
    color: {
      primary: {
        type: String,
        default: "#3B82F6" // Blue
      },
      secondary: {
        type: String,
        default: "#EBF8FF" // Light blue
      }
    }
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
  }
);

// Generate slug from name before saving
categorySchema.pre("save", function(next) {
  if (this.isModified("name") || this.isNew) {
    this.slug = this.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
  }
  
  // Set default SEO fields if not provided
  if (!this.seoTitle) {
    this.seoTitle = this.name;
  }
  if (!this.seoDescription) {
    this.seoDescription = `Shop ${this.name.toLowerCase()} online. ${this.description || 'Fresh and quality products.'}`;
  }
  
  next();
});

// Virtual for product reference (will populate later)
categorySchema.virtual("products", {
  ref: "Product",
  localField: "_id",
  foreignField: "category"
});

// Indexes (name and slug automatically indexed due to unique: true)
categorySchema.index({ isActive: 1 });
categorySchema.index({ sortOrder: 1 });

// Static methods
categorySchema.statics.getActiveCategories = function() {
  return this.find({ isActive: true }).sort({ sortOrder: 1, name: 1 });
};

categorySchema.statics.findBySlug = function(slug) {
  return this.findOne({ slug, isActive: true });
};

// Instance methods
categorySchema.methods.updateProductCount = async function() {
  const Product = mongoose.model("Product");
  this.productCount = await Product.countDocuments({ 
    category: this._id, 
    isActive: true 
  });
  return this.save();
};

export const Category = mongoose.model("Category", categorySchema);