import { Cart, Product } from "../models/index.js";
import { asyncHandler } from "../middleware/error.js";
import { sendSuccess, sendError } from "../utils/apiResponse.js";

// @desc    Get user's cart
// @route   GET /api/cart
// @access  Private
export const getCart = asyncHandler(async (req, res) => {
  const userId = req.user.id; // From authentication middleware
  
  const cart = await Cart.findActiveCart(userId);
  
  if (!cart) {
    // Create empty cart if doesn't exist
    const newCart = await Cart.createOrGetCart(userId);
    return sendSuccess(res, newCart, "Empty cart created");
  }
  
  sendSuccess(res, cart, "Cart retrieved successfully");
});

// @desc    Add item to cart
// @route   POST /api/cart/add
// @access  Private
export const addToCart = asyncHandler(async (req, res) => {
  const { productId, quantity = 1 } = req.body;
  const userId = req.user.id; // From authentication middleware
  
  if (!productId) {
    return sendError(res, "Product ID is required", 400);
  }
  
  if (quantity < 1) {
    return sendError(res, "Quantity must be at least 1", 400);
  }
  
  // Get or create cart
  const cart = await Cart.createOrGetCart(userId);
  
  try {
    await cart.addItem(productId, quantity);
    
    // Get updated cart with populated data
    const updatedCart = await Cart.findActiveCart(userId);
    
    sendSuccess(res, updatedCart, "Item added to cart successfully");
  } catch (error) {
    sendError(res, error.message, 400);
  }
});

// @desc    Update item quantity in cart
// @route   PUT /api/cart/update
// @access  Private
export const updateCartItem = asyncHandler(async (req, res) => {
  const { productId, quantity } = req.body;
  const userId = req.user.id; // From authentication middleware
  
  console.log('=== UPDATE CART ITEM DEBUG ===');
  console.log('User ID:', userId);
  console.log('Product ID:', productId, 'Type:', typeof productId);
  console.log('Quantity:', quantity, 'Type:', typeof quantity);
  console.log('Request body:', req.body);
  
  if (!productId) {
    console.log('ERROR: Product ID is missing');
    return sendError(res, "Product ID is required", 400);
  }
  
  if (quantity < 0) {
    console.log('ERROR: Quantity is negative');
    return sendError(res, "Quantity cannot be negative", 400);
  }
  
  console.log('Finding cart for user:', userId);
  const cart = await Cart.findActiveCart(userId);
  
  if (!cart) {
    console.log('ERROR: Cart not found for user:', userId);
    return sendError(res, "Cart not found", 404);
  }
  
  console.log('Cart found:', cart._id);
  console.log('Cart items:', cart.items.map(item => ({
    productId: item.product._id || item.product,
    quantity: item.quantity
  })));
  
  try {
    console.log('Calling updateItemQuantity...');
    await cart.updateItemQuantity(productId, quantity);
    
    // Get updated cart with populated data
    const updatedCart = await Cart.findActiveCart(userId);
    
    const message = quantity === 0 ? "Item removed from cart" : "Item quantity updated";
    console.log('SUCCESS: Cart updated');
    sendSuccess(res, updatedCart, message);
  } catch (error) {
    console.error('ERROR in updateItemQuantity:', error.message);
    sendError(res, error.message, 400);
  }
});

// @desc    Remove item from cart
// @route   DELETE /api/cart/remove/:productId
// @access  Private
export const removeFromCart = asyncHandler(async (req, res) => {
  const { productId } = req.params;
  const userId = req.user.id; // From authentication middleware
  
  const cart = await Cart.findActiveCart(userId);
  
  if (!cart) {
    return sendError(res, "Cart not found", 404);
  }
  
  await cart.removeItem(productId);
  
  // Get updated cart with populated data
  const updatedCart = await Cart.findActiveCart(userId);
  
  sendSuccess(res, updatedCart, "Item removed from cart successfully");
});

// @desc    Clear entire cart
// @route   DELETE /api/cart/clear
// @access  Private
export const clearCart = asyncHandler(async (req, res) => {
  const userId = req.user.id; // From authentication middleware
  
  const cart = await Cart.findActiveCart(userId);
  
  if (!cart) {
    return sendError(res, "Cart not found", 404);
  }
  
  await cart.clearCart();
  
  // Get updated cart with populated data
  const updatedCart = await Cart.findActiveCart(userId);
  
  sendSuccess(res, updatedCart, "Cart cleared successfully");
});

// @desc    Apply coupon to cart
// @route   POST /api/cart/apply-coupon
// @access  Private
export const applyCoupon = asyncHandler(async (req, res) => {
  const { couponCode } = req.body;
  const userId = req.user.id; // From authentication middleware
  
  if (!couponCode) {
    return sendError(res, "Coupon code is required", 400);
  }
  
  const cart = await Cart.findActiveCart(userId);
  
  if (!cart) {
    return sendError(res, "Cart not found", 404);
  }
  
  // TODO: Implement coupon validation logic
  // For now, we'll just apply a sample discount
  const discountAmount = cart.totals.subtotal * 0.1; // 10% discount
  
  await cart.applyCoupon(couponCode, discountAmount, "percentage");
  
  // Get updated cart with populated data
  const updatedCart = await Cart.findActiveCart(userId);
  
  sendSuccess(res, updatedCart, "Coupon applied successfully");
});

// @desc    Remove coupon from cart
// @route   DELETE /api/cart/remove-coupon/:couponCode
// @access  Private
export const removeCoupon = asyncHandler(async (req, res) => {
  const { couponCode } = req.params;
  const userId = req.user.id; // From authentication middleware
  
  const cart = await Cart.findActiveCart(userId);
  
  if (!cart) {
    return sendError(res, "Cart not found", 404);
  }
  
  await cart.removeCoupon(couponCode);
  
  // Get updated cart with populated data
  const updatedCart = await Cart.findActiveCart(userId);
  
  sendSuccess(res, updatedCart, "Coupon removed successfully");
});

// @desc    Validate cart items (check stock availability)
// @route   POST /api/cart/validate
// @access  Private
export const validateCart = asyncHandler(async (req, res) => {
  const userId = req.user.id; // From authentication middleware
  
  const cart = await Cart.findActiveCart(userId);
  
  if (!cart) {
    return sendError(res, "Cart not found", 404);
  }
  
  const unavailableItems = await cart.validateStock();
  
  if (unavailableItems.length > 0) {
    return sendSuccess(res, {
      isValid: false,
      unavailableItems,
      cart
    }, "Cart validation failed - some items are unavailable");
  }
  
  sendSuccess(res, {
    isValid: true,
    cart
  }, "Cart validation successful");
});

// @desc    Get cart summary (for checkout preview)
// @route   GET /api/cart/summary
// @access  Private
export const getCartSummary = asyncHandler(async (req, res) => {
  const userId = req.user.id; // From authentication middleware
  
  const cart = await Cart.findActiveCart(userId);
  
  if (!cart || cart.items.length === 0) {
    return sendError(res, "Cart is empty", 400);
  }
  
  // Validate stock before checkout
  const unavailableItems = await cart.validateStock();
  
  if (unavailableItems.length > 0) {
    return sendError(res, "Some items in cart are no longer available", 400, unavailableItems);
  }
  
  const summary = {
    items: cart.items.map(item => ({
      product: item.product,
      quantity: item.quantity,
      unitPrice: item.priceAtAddition,
      totalPrice: item.priceAtAddition * item.quantity
    })),
    itemCount: cart.itemCount,
    totals: cart.totals,
    appliedCoupons: cart.appliedCoupons,
    shippingAddress: cart.shippingAddress
  };
  
  sendSuccess(res, summary, "Cart summary retrieved successfully");
});

// @desc    Update shipping address in cart
// @route   PUT /api/cart/shipping-address
// @access  Private
export const updateShippingAddress = asyncHandler(async (req, res) => {
  const { address } = req.body;
  const userId = req.user.id; // From authentication middleware
  
  const cart = await Cart.findActiveCart(userId);
  
  if (!cart) {
    return sendError(res, "Cart not found", 404);
  }
  
  cart.shippingAddress = address;
  await cart.save();
  
  sendSuccess(res, cart, "Shipping address updated successfully");
});