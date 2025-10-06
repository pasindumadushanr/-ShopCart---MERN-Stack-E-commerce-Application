import { Order } from "../models/Order.js";
import { Product } from "../models/Product.js";
import { User } from "../models/User.js";
import { Cart } from "../models/Cart.js";
import { sendSuccess, sendError } from "../utils/apiResponse.js";
import mongoose from "mongoose";

// @desc Get all orders with pagination and filtering
// @route GET /api/orders
// @access Private/Admin
export const getAllOrders = async (req, res, next) => {
  try {
    const {
      page = 1,
      limit = 10,
      status,
      sortBy = 'createdAt',
      sortOrder = 'desc',
      search
    } = req.query;

    // Build filter query
    const filter = {};
    if (status && status !== 'all') {
      filter.status = status;
    }

    // Search in order number or user email
    if (search) {
      const searchRegex = new RegExp(search, 'i');
      const users = await User.find({ email: searchRegex }).select('_id');
      filter.$or = [
        { orderNumber: searchRegex },
        { user: { $in: users.map(u => u._id) } }
      ];
    }

    // Calculate pagination
    const skip = (page - 1) * limit;
    const sortOptions = { [sortBy]: sortOrder === 'desc' ? -1 : 1 };

    // Get orders with user details
    const orders = await Order.find(filter)
      .populate('user', 'firstName lastName email')
      .populate('items.product', 'name images')
      .sort(sortOptions)
      .limit(parseInt(limit))
      .skip(skip)
      .lean();

    // Get total count for pagination
    const totalOrders = await Order.countDocuments(filter);
    const totalPages = Math.ceil(totalOrders / limit);

    sendSuccess(res, {
      orders,
      pagination: {
        currentPage: parseInt(page),
        totalPages,
        totalOrders,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1
      }
    }, 'Orders retrieved successfully');

  } catch (error) {
    console.error('Get all orders error:', error);
    sendError(res, 'Failed to retrieve orders', 500);
  }
};

// @desc Get order by ID
// @route GET /api/orders/:id
// @access Private
export const getOrderById = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return sendError(res, 'Invalid order ID', 400);
    }

    const order = await Order.findById(id)
      .populate('user', 'firstName lastName email phone')
      .populate('items.product', 'name images price')
      .lean();

    if (!order) {
      return sendError(res, 'Order not found', 404);
    }

    // Check if user can access this order (admin or order owner)
    if (req.user.role !== 'admin' && order.user._id.toString() !== req.user._id.toString()) {
      return sendError(res, 'Access denied', 403);
    }

    sendSuccess(res, order, 'Order retrieved successfully');

  } catch (error) {
    console.error('Get order by ID error:', error);
    sendError(res, 'Failed to retrieve order', 500);
  }
};

// @desc Create new order
// @route POST /api/orders
// @access Private
export const createOrder = async (req, res, next) => {
  try {
    const { 
      shippingAddress,
      paymentMethod = 'card',
      notes
    } = req.body;

    // Get user's cart
    const cart = await Cart.findOne({ user: req.user._id })
      .populate('items.product')
      .lean();

    if (!cart || !cart.items.length) {
      return sendError(res, 'Cart is empty', 400);
    }

    // Validate shipping address
    if (!shippingAddress) {
      return sendError(res, 'Shipping address is required', 400);
    }
    
    if (!shippingAddress.street) {
      return sendError(res, 'Street address is required', 400);
    }
    
    if (!shippingAddress.city) {
      return sendError(res, 'City is required', 400);
    }
    
    if (!shippingAddress.postalCode) {
      return sendError(res, 'Postal code is required', 400);
    }

    // Prepare order items and calculate totals
    const orderItems = [];
    let subtotal = 0;

    for (const cartItem of cart.items) {
      const product = cartItem.product;
      
      // Check product availability
      if (!product.isActive || !product.isAvailable) {
        return sendError(res, `Product ${product.name} is not available`, 400);
      }

      // Check stock
      if (product.stock.quantity < cartItem.quantity) {
        return sendError(res, `Insufficient stock for ${product.name}`, 400);
      }

      const itemPrice = product.price.discounted || product.price.original;
      const totalPrice = itemPrice * cartItem.quantity;
      subtotal += totalPrice;

      orderItems.push({
        product: product._id,
        productSnapshot: {
          name: product.name,
          price: itemPrice,
          image: product.images.length ? product.images[0].url : null
        },
        quantity: cartItem.quantity,
        unitPrice: itemPrice,
        totalPrice: totalPrice
      });
    }

    // Calculate shipping and taxes (simplified)
    const shippingCost = subtotal > 50000 ? 0 : 5000; // Free shipping over Rs. 50,000
    const tax = subtotal * 0.1; // 10% tax
    const totalAmount = subtotal + shippingCost + tax;

    // Generate order number
    const orderCount = await Order.countDocuments();
    const orderNumber = `ORD-${new Date().getFullYear()}-${String(orderCount + 1).padStart(4, '0')}`;

    // Create order
    const order = await Order.create({
      orderNumber,
      user: req.user._id,
      items: orderItems,
      shipping: {
        address: shippingAddress,
        cost: shippingCost,
        estimatedDelivery: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000) // 5 days
      },
      payment: {
        method: paymentMethod,
        status: 'pending'
      },
      pricing: {
        subtotal,
        tax,
        shippingCost,
        totalAmount
      },
      notes,
      status: 'pending'
    });

    // Update product stock
    for (const item of orderItems) {
      await Product.findByIdAndUpdate(
        item.product,
        { $inc: { 'stock.quantity': -item.quantity } }
      );
    }

    // Clear user's cart
    await Cart.findOneAndUpdate(
      { user: req.user._id },
      { $set: { items: [] } }
    );

    // Populate order for response
    const populatedOrder = await Order.findById(order._id)
      .populate('user', 'firstName lastName email')
      .populate('items.product', 'name images');

    sendSuccess(res, populatedOrder, 'Order created successfully', 201);

  } catch (error) {
    console.error('Create order error:', error);
    sendError(res, 'Failed to create order', 500);
  }
};

// @desc Update order status
// @route PUT /api/orders/:id/status
// @access Private/Admin
export const updateOrderStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return sendError(res, 'Invalid order ID', 400);
    }

    const validStatuses = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];
    if (!validStatuses.includes(status)) {
      return sendError(res, 'Invalid order status', 400);
    }

    const order = await Order.findById(id);
    if (!order) {
      return sendError(res, 'Order not found', 404);
    }

    // Prevent status changes for cancelled orders
    if (order.status === 'cancelled' && status !== 'cancelled') {
      return sendError(res, 'Cannot change status of cancelled order', 400);
    }

    // Update order status
    order.status = status;
    order.updatedAt = new Date();

    // Update payment status for delivered orders
    if (status === 'delivered' && order.payment.status === 'pending') {
      order.payment.status = 'completed';
    }

    // Update delivery date for shipped orders
    if (status === 'shipped' && !order.shipping.shippedAt) {
      order.shipping.shippedAt = new Date();
    }

    // Update delivery date for delivered orders
    if (status === 'delivered' && !order.shipping.deliveredAt) {
      order.shipping.deliveredAt = new Date();
    }

    await order.save();

    // Populate order for response
    const populatedOrder = await Order.findById(order._id)
      .populate('user', 'firstName lastName email')
      .populate('items.product', 'name images');

    sendSuccess(res, populatedOrder, `Order status updated to ${status}`);

  } catch (error) {
    console.error('Update order status error:', error);
    sendError(res, 'Failed to update order status', 500);
  }
};

// @desc Cancel order
// @route PUT /api/orders/:id/cancel
// @access Private
export const cancelOrder = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return sendError(res, 'Invalid order ID', 400);
    }

    const order = await Order.findById(id);
    if (!order) {
      return sendError(res, 'Order not found', 404);
    }

    // Check if user can cancel this order
    if (req.user.role !== 'admin' && order.user.toString() !== req.user._id.toString()) {
      return sendError(res, 'Access denied', 403);
    }

    // Check if order can be cancelled
    if (['shipped', 'delivered', 'cancelled'].includes(order.status)) {
      return sendError(res, 'Order cannot be cancelled', 400);
    }

    // Update order status
    order.status = 'cancelled';
    order.payment.status = 'refunded';
    order.updatedAt = new Date();

    await order.save();

    // Restore product stock
    for (const item of order.items) {
      await Product.findByIdAndUpdate(
        item.product,
        { $inc: { 'stock.quantity': item.quantity } }
      );
    }

    sendSuccess(res, order, 'Order cancelled successfully');

  } catch (error) {
    console.error('Cancel order error:', error);
    sendError(res, 'Failed to cancel order', 500);
  }
};

// @desc Get orders by user
// @route GET /api/orders/my-orders
// @access Private
export const getOrdersByUser = async (req, res, next) => {
  try {
    const {
      page = 1,
      limit = 10,
      status,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;

    // Build filter query
    const filter = { user: req.user._id };
    if (status && status !== 'all') {
      filter.status = status;
    }

    // Calculate pagination
    const skip = (page - 1) * limit;
    const sortOptions = { [sortBy]: sortOrder === 'desc' ? -1 : 1 };

    // Get user's orders
    const orders = await Order.find(filter)
      .populate('items.product', 'name images')
      .sort(sortOptions)
      .limit(parseInt(limit))
      .skip(skip)
      .lean();

    // Get total count
    const totalOrders = await Order.countDocuments(filter);
    const totalPages = Math.ceil(totalOrders / limit);

    sendSuccess(res, {
      orders,
      pagination: {
        currentPage: parseInt(page),
        totalPages,
        totalOrders,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1
      }
    }, 'User orders retrieved successfully');

  } catch (error) {
    console.error('Get orders by user error:', error);
    sendError(res, 'Failed to retrieve orders', 500);
  }
};

// @desc Get order statistics
// @route GET /api/orders/stats/overview
// @access Private/Admin
export const getOrderStats = async (req, res, next) => {
  try {
    // Get current date ranges
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const startOfWeek = new Date(now.setDate(now.getDate() - now.getDay()));
    const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    // Get order counts by status
    const statusCounts = await Order.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
          totalAmount: { $sum: '$pricing.totalAmount' }
        }
      }
    ]);

    // Get recent orders activity
    const recentActivity = await Order.aggregate([
      {
        $match: {
          createdAt: { $gte: startOfWeek }
        }
      },
      {
        $group: {
          _id: {
            $dateToString: { format: '%Y-%m-%d', date: '$createdAt' }
          },
          count: { $sum: 1 },
          revenue: { $sum: '$pricing.totalAmount' }
        }
      },
      { $sort: { '_id': 1 } }
    ]);

    // Calculate totals
    const totalOrders = await Order.countDocuments();
    const totalRevenue = await Order.aggregate([
      {
        $group: {
          _id: null,
          total: { $sum: '$pricing.totalAmount' }
        }
      }
    ]);

    // Monthly stats
    const monthlyStats = await Order.aggregate([
      {
        $match: {
          createdAt: { $gte: startOfMonth }
        }
      },
      {
        $group: {
          _id: null,
          orders: { $sum: 1 },
          revenue: { $sum: '$pricing.totalAmount' }
        }
      }
    ]);

    const stats = {
      overview: {
        totalOrders,
        totalRevenue: totalRevenue[0]?.total || 0,
        monthlyOrders: monthlyStats[0]?.orders || 0,
        monthlyRevenue: monthlyStats[0]?.revenue || 0
      },
      statusBreakdown: statusCounts.reduce((acc, item) => {
        acc[item._id] = {
          count: item.count,
          revenue: item.totalAmount
        };
        return acc;
      }, {}),
      recentActivity
    };

    sendSuccess(res, stats, 'Order statistics retrieved successfully');

  } catch (error) {
    console.error('Get order stats error:', error);
    sendError(res, 'Failed to retrieve order statistics', 500);
  }
};