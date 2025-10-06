import mongoose from "mongoose";

const cartItemSchema = new mongoose.Schema({
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Product",
    required: [true, "Product is required"]
  },
  quantity: {
    type: Number,
    required: [true, "Quantity is required"],
    min: [1, "Quantity must be at least 1"],
    default: 1
  },
  // Store price at time of adding to cart (for price consistency)
  priceAtAddition: {
    type: Number,
    required: [true, "Price at addition is required"],
    min: [0, "Price cannot be negative"]
  },
  addedAt: {
    type: Date,
    default: Date.now
  }
});

const cartSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "User is required"],
      unique: true // One cart per user
    },
    items: [cartItemSchema],
    // Cart Status
    status: {
      type: String,
      enum: ["active", "saved", "expired"],
      default: "active"
    },
    // Cart totals (calculated virtually but can be cached here)
    totals: {
      subtotal: {
        type: Number,
        default: 0
      },
      tax: {
        type: Number,
        default: 0
      },
      shipping: {
        type: Number,
        default: 0
      },
      discount: {
        type: Number,
        default: 0
      },
      total: {
        type: Number,
        default: 0
      }
    },
    // Applied coupons/discounts
    appliedCoupons: [{
      code: String,
      discountAmount: Number,
      discountType: {
        type: String,
        enum: ["percentage", "fixed"]
      }
    }],
    // Cart metadata
    lastActivity: {
      type: Date,
      default: Date.now
    },
    // Shipping info (for checkout preparation)
    shippingAddress: {
      street: String,
      city: String,
      state: String,
      zipCode: String,
      country: String
    },
    // Cart expiry (for cleanup)
    expiresAt: {
      type: Date,
      default: () => new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) // 30 days
      // Note: TTL index is created separately below, not here to avoid duplication
    }
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
  }
);

// Virtual for total items count
cartSchema.virtual("itemCount").get(function() {
  return this.items.reduce((total, item) => total + item.quantity, 0);
});

// Virtual for subtotal calculation
cartSchema.virtual("calculatedSubtotal").get(function() {
  return this.items.reduce((total, item) => {
    return total + (item.priceAtAddition * item.quantity);
  }, 0);
});

// Pre-save middleware to update totals and last activity
cartSchema.pre("save", function(next) {
  this.lastActivity = new Date();
  
  // Calculate subtotal
  this.totals.subtotal = this.calculatedSubtotal;
  
  // Calculate tax (example: 10% tax rate)
  this.totals.tax = Math.round(this.totals.subtotal * 0.10 * 100) / 100;
  
  // Calculate shipping (free shipping over 2000 LKR)
  this.totals.shipping = this.totals.subtotal >= 2000 ? 0 : 200;
  
  // Calculate total after applying discounts
  const discountAmount = this.appliedCoupons.reduce((total, coupon) => {
    return total + coupon.discountAmount;
  }, 0);
  
  this.totals.discount = discountAmount;
  this.totals.total = this.totals.subtotal + this.totals.tax + this.totals.shipping - this.totals.discount;
  
  // Ensure total is not negative
  if (this.totals.total < 0) {
    this.totals.total = 0;
  }
  
  next();
});

// Indexes
// Note: user field already has unique:true, so automatic index is created
cartSchema.index({ status: 1 });
cartSchema.index({ lastActivity: -1 });
cartSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

// Static methods
cartSchema.statics.findActiveCart = function(userId) {
  return this.findOne({ user: userId, status: "active" })
    .populate({
      path: "items.product",
      populate: {
        path: "category"
      }
    });
};

cartSchema.statics.createOrGetCart = async function(userId) {
  let cart = await this.findActiveCart(userId);
  if (!cart) {
    cart = new this({ user: userId, items: [] });
    await cart.save();
  }
  return cart;
};

// Instance methods
cartSchema.methods.addItem = async function(productId, quantity = 1) {
  const Product = mongoose.model("Product");
  const product = await Product.findById(productId);
  
  if (!product) {
    throw new Error("Product not found");
  }
  
  if (!product.isAvailable || product.stock.quantity < quantity) {
    throw new Error("Product is not available or insufficient stock");
  }
  
  // Check if item already exists in cart
  const existingItemIndex = this.items.findIndex(
    item => item.product.toString() === productId.toString()
  );
  
  if (existingItemIndex > -1) {
    // Update quantity of existing item
    const newQuantity = this.items[existingItemIndex].quantity + quantity;
    
    if (newQuantity > product.stock.quantity) {
      throw new Error("Requested quantity exceeds available stock");
    }
    
    this.items[existingItemIndex].quantity = newQuantity;
  } else {
    // Add new item to cart
    this.items.push({
      product: productId,
      quantity: quantity,
      priceAtAddition: product.effectivePrice,
      addedAt: new Date()
    });
  }
  
  return this.save();
};

cartSchema.methods.updateItemQuantity = async function(productId, quantity) {
  console.log('=== UPDATE ITEM QUANTITY DEBUG ===');
  console.log('Looking for productId:', productId, 'Type:', typeof productId);
  console.log('Requested quantity:', quantity);
  
  const Product = mongoose.model("Product");
  const product = await Product.findById(productId);
  
  if (!product) {
    console.log('ERROR: Product not found in database');
    throw new Error("Product not found");
  }
  
  console.log('Product found:', product._id);
  
  if (quantity > product.stock.quantity) {
    console.log('ERROR: Quantity exceeds stock');
    throw new Error("Requested quantity exceeds available stock");
  }
  
  console.log('Cart items to search through:');
  this.items.forEach((item, index) => {
    console.log(`Item ${index}:`, {
      productId: item.product._id || item.product,
      productIdString: (item.product._id || item.product).toString(),
      quantity: item.quantity,
      match: (item.product._id || item.product).toString() === productId.toString()
    });
  });
  
  const itemIndex = this.items.findIndex(
    item => (item.product._id || item.product).toString() === productId.toString()
  );
  
  console.log('Item index found:', itemIndex);
  
  if (itemIndex === -1) {
    console.log('ERROR: Item not found in cart');
    throw new Error("Item not found in cart");
  }
  
  if (quantity <= 0) {
    console.log('Removing item from cart');
    // Remove item if quantity is 0 or negative
    this.items.splice(itemIndex, 1);
  } else {
    console.log('Updating item quantity');
    this.items[itemIndex].quantity = quantity;
  }
  
  return this.save();
};

cartSchema.methods.removeItem = function(productId) {
  this.items = this.items.filter(
    item => item.product.toString() !== productId.toString()
  );
  return this.save();
};

cartSchema.methods.clearCart = function() {
  this.items = [];
  this.appliedCoupons = [];
  return this.save();
};

cartSchema.methods.applyCoupon = function(couponCode, discountAmount, discountType = "fixed") {
  // Remove existing coupon with same code
  this.appliedCoupons = this.appliedCoupons.filter(coupon => coupon.code !== couponCode);
  
  // Add new coupon
  this.appliedCoupons.push({
    code: couponCode,
    discountAmount: discountAmount,
    discountType: discountType
  });
  
  return this.save();
};

cartSchema.methods.removeCoupon = function(couponCode) {
  this.appliedCoupons = this.appliedCoupons.filter(coupon => coupon.code !== couponCode);
  return this.save();
};

cartSchema.methods.validateStock = async function() {
  const Product = mongoose.model("Product");
  const unavailableItems = [];
  
  for (let item of this.items) {
    const product = await Product.findById(item.product);
    
    if (!product || !product.isAvailable) {
      unavailableItems.push({
        item: item,
        reason: "Product no longer available"
      });
    } else if (product.stock.quantity < item.quantity) {
      unavailableItems.push({
        item: item,
        reason: `Only ${product.stock.quantity} items available`,
        availableQuantity: product.stock.quantity
      });
    }
  }
  
  return unavailableItems;
};

export const Cart = mongoose.model("Cart", cartSchema);