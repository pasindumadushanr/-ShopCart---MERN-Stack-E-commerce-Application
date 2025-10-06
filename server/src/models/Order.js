import mongoose from "mongoose";

const orderItemSchema = new mongoose.Schema({
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Product",
    required: [true, "Product is required"]
  },
  // Store product details at time of order (for historical accuracy)
  productSnapshot: {
    name: String,
    price: Number,
    image: String
  },
  quantity: {
    type: Number,
    required: [true, "Quantity is required"],
    min: [1, "Quantity must be at least 1"]
  },
  unitPrice: {
    type: Number,
    required: [true, "Unit price is required"],
    min: [0, "Unit price cannot be negative"]
  },
  totalPrice: {
    type: Number,
    required: [true, "Total price is required"],
    min: [0, "Total price cannot be negative"]
  }
});

const orderSchema = new mongoose.Schema(
  {
    // Order identification
    orderNumber: {
      type: String,
      unique: true,
      required: true
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "User is required"]
    },
    
    // Order items
    items: [orderItemSchema],
    
    // Order totals
    totals: {
      subtotal: {
        type: Number,
        required: true,
        min: [0, "Subtotal cannot be negative"]
      },
      tax: {
        type: Number,
        default: 0,
        min: [0, "Tax cannot be negative"]
      },
      shipping: {
        type: Number,
        default: 0,
        min: [0, "Shipping cannot be negative"]
      },
      discount: {
        type: Number,
        default: 0,
        min: [0, "Discount cannot be negative"]
      },
      total: {
        type: Number,
        required: true,
        min: [0, "Total cannot be negative"]
      }
    },
    
    // Applied discounts/coupons
    appliedCoupons: [{
      code: String,
      discountAmount: Number,
      discountType: {
        type: String,
        enum: ["percentage", "fixed"]
      }
    }],
    
    // Customer information (snapshot at time of order)
    customer: {
      name: {
        type: String,
        required: true
      },
      email: {
        type: String,
        required: true
      },
      phone: String
    },
    
    // Shipping information
    shippingAddress: {
      street: {
        type: String,
        required: true
      },
      city: {
        type: String,
        required: true
      },
      state: {
        type: String,
        required: true
      },
      zipCode: {
        type: String,
        required: true
      },
      country: {
        type: String,
        required: true,
        default: "Sri Lanka"
      }
    },
    
    // Billing information (can be same as shipping)
    billingAddress: {
      street: String,
      city: String,
      state: String,
      zipCode: String,
      country: String
    },
    
    // Order status
    status: {
      type: String,
      enum: [
        "pending",        // Order created, payment pending
        "confirmed",      // Payment confirmed
        "processing",     // Order being prepared
        "shipped",        // Order shipped
        "delivered",      // Order delivered
        "cancelled",      // Order cancelled
        "refunded"        // Order refunded
      ],
      default: "pending"
    },
    
    // Payment information
    payment: {
      method: {
        type: String,
        enum: ["cash_on_delivery", "credit_card", "debit_card", "bank_transfer", "digital_wallet"],
        default: "cash_on_delivery"
      },
      status: {
        type: String,
        enum: ["pending", "completed", "failed", "refunded"],
        default: "pending"
      },
      transactionId: String,
      paymentDate: Date,
      paymentGateway: String // e.g., "stripe", "paypal", "razorpay"
    },
    
    // Shipping information
    shipping: {
      method: {
        type: String,
        enum: ["standard", "express", "same_day", "pickup"],
        default: "standard"
      },
      cost: {
        type: Number,
        default: 0
      },
      estimatedDelivery: Date,
      actualDelivery: Date,
      trackingNumber: String,
      carrier: String // e.g., "DHL", "FedEx", "Local Delivery"
    },
    
    // Order timeline
    timeline: [{
      status: String,
      timestamp: {
        type: Date,
        default: Date.now
      },
      note: String,
      updatedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
      }
    }],
    
    // Order notes
    notes: {
      customer: String,  // Customer notes/instructions
      internal: String   // Internal notes for admin/staff
    },
    
    // Cancel/Return information
    cancellation: {
      reason: String,
      cancelledAt: Date,
      cancelledBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
      },
      refundAmount: Number,
      refundStatus: {
        type: String,
        enum: ["pending", "completed", "failed"],
        default: "pending"
      }
    }
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
  }
);

// Virtual for total items count
orderSchema.virtual("itemCount").get(function() {
  return this.items.reduce((total, item) => total + item.quantity, 0);
});

// Virtual for order age
orderSchema.virtual("orderAge").get(function() {
  return Math.floor((Date.now() - this.createdAt) / (1000 * 60 * 60 * 24)); // days
});

// Pre-save middleware to generate order number and update timeline
orderSchema.pre("save", async function(next) {
  // Generate order number if new order
  if (this.isNew) {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    
    // Count orders today for sequential numbering
    const startOfDay = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    const endOfDay = new Date(startOfDay);
    endOfDay.setDate(endOfDay.getDate() + 1);
    
    const ordersToday = await this.constructor.countDocuments({
      createdAt: { $gte: startOfDay, $lt: endOfDay }
    });
    
    const orderNum = String(ordersToday + 1).padStart(4, '0');
    this.orderNumber = `ORD-${year}${month}${day}-${orderNum}`;
    
    // Add initial timeline entry
    this.timeline.push({
      status: this.status,
      timestamp: new Date(),
      note: "Order created"
    });
  }
  
  // Update timeline on status change
  if (this.isModified("status") && !this.isNew) {
    this.timeline.push({
      status: this.status,
      timestamp: new Date(),
      note: `Status changed to ${this.status}`
    });
  }
  
  next();
});

// Indexes
// Note: orderNumber field already has unique:true, so automatic index is created
orderSchema.index({ user: 1 });
orderSchema.index({ status: 1 });
orderSchema.index({ createdAt: -1 });
orderSchema.index({ "payment.status": 1 });
orderSchema.index({ "customer.email": 1 });

// Static methods
orderSchema.statics.findByOrderNumber = function(orderNumber) {
  return this.findOne({ orderNumber })
    .populate("user", "name email")
    .populate("items.product", "name images");
};

orderSchema.statics.getOrdersByUser = function(userId, options = {}) {
  const { page = 1, limit = 10, status } = options;
  const query = { user: userId };
  
  if (status) {
    query.status = status;
  }
  
  return this.find(query)
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit)
    .populate("items.product", "name images");
};

orderSchema.statics.getRecentOrders = function(limit = 20) {
  return this.find()
    .sort({ createdAt: -1 })
    .limit(limit)
    .populate("user", "name email")
    .populate("items.product", "name");
};

// Instance methods
orderSchema.methods.canBeCancelled = function() {
  return ["pending", "confirmed"].includes(this.status);
};

orderSchema.methods.cancel = function(reason, cancelledBy) {
  if (!this.canBeCancelled()) {
    throw new Error("Order cannot be cancelled at this stage");
  }
  
  this.status = "cancelled";
  this.cancellation = {
    reason: reason,
    cancelledAt: new Date(),
    cancelledBy: cancelledBy
  };
  
  return this.save();
};

orderSchema.methods.updateStatus = function(newStatus, note = "", updatedBy = null) {
  this.status = newStatus;
  
  // Add timeline entry (will be handled by pre-save middleware)
  if (note) {
    this.timeline[this.timeline.length - 1].note = note;
  }
  if (updatedBy) {
    this.timeline[this.timeline.length - 1].updatedBy = updatedBy;
  }
  
  return this.save();
};

orderSchema.methods.addNote = function(noteText, isInternal = false) {
  if (isInternal) {
    this.notes.internal = noteText;
  } else {
    this.notes.customer = noteText;
  }
  return this.save();
};

orderSchema.methods.calculateTotals = function() {
  // Calculate subtotal from items
  this.totals.subtotal = this.items.reduce((sum, item) => sum + item.totalPrice, 0);
  
  // Calculate total
  this.totals.total = this.totals.subtotal + this.totals.tax + this.totals.shipping - this.totals.discount;
  
  return this;
};

export const Order = mongoose.model("Order", orderSchema);