import React, { createContext, useReducer, useEffect } from 'react';
import { cartAPI } from '../services/api';
import { useAuth } from '../hooks/useAuth';
import toast from 'react-hot-toast';

// Cart Context
const CartContext = createContext();

// Cart Actions
const CART_ACTIONS = {
  FETCH_START: 'FETCH_START',
  FETCH_SUCCESS: 'FETCH_SUCCESS',
  FETCH_ERROR: 'FETCH_ERROR',
  ADD_ITEM: 'ADD_ITEM',
  UPDATE_ITEM: 'UPDATE_ITEM',
  REMOVE_ITEM: 'REMOVE_ITEM',
  CLEAR_CART: 'CLEAR_CART',
  APPLY_COUPON: 'APPLY_COUPON',
  REMOVE_COUPON: 'REMOVE_COUPON',
  SET_LOADING: 'SET_LOADING',
};

// Initial state
const initialState = {
  items: [],
  itemCount: 0,
  totals: {
    subtotal: 0,
    shipping: 0,
    tax: 0,
    discount: 0,
    total: 0,
  },
  appliedCoupons: [],
  shippingAddress: null,
  loading: false,
  error: null,
};

// Cart reducer
const cartReducer = (state, action) => {
  switch (action.type) {
    case CART_ACTIONS.FETCH_START:
    case CART_ACTIONS.SET_LOADING:
      return {
        ...state,
        loading: action.payload !== undefined ? action.payload : true,
      };

    case CART_ACTIONS.FETCH_SUCCESS:
      return {
        ...state,
        ...action.payload,
        loading: false,
        error: null,
      };

    case CART_ACTIONS.FETCH_ERROR:
      return {
        ...state,
        loading: false,
        error: action.payload,
      };

    case CART_ACTIONS.CLEAR_CART:
      return {
        ...initialState,
        loading: false,
      };

    case CART_ACTIONS.REMOVE_ITEM: {
      const filteredItems = state.items.filter(
        item => item.product._id !== action.payload
      );
      return {
        ...state,
        items: filteredItems,
        itemCount: filteredItems.reduce((total, item) => total + item.quantity, 0),
        loading: false,
      };
    }

    default:
      return state;
  }
};

// Cart Provider
export const CartProvider = ({ children }) => {
  const [state, dispatch] = useReducer(cartReducer, initialState);
  const { isAuthenticated } = useAuth();

  // Fetch cart when user is authenticated
  useEffect(() => {
    if (isAuthenticated) {
      fetchCart();
    } else {
      dispatch({ type: CART_ACTIONS.CLEAR_CART });
    }
  }, [isAuthenticated]);

  const fetchCart = async () => {
    try {
      dispatch({ type: CART_ACTIONS.FETCH_START });
      console.log('CartContext: Fetching cart data...');
      const response = await cartAPI.get();
      console.log('CartContext: Fetch response:', response.data);
      // Handle the correct API response structure
      const cartData = response.data?.data || response.data || {};
      console.log('CartContext: Cart data to update:', cartData);
      console.log('CartContext: Items in cart:', cartData.items);
      console.log('CartContext: Number of items:', cartData.items?.length);
      dispatch({
        type: CART_ACTIONS.FETCH_SUCCESS,
        payload: cartData,
      });
      console.log('CartContext: Cart state updated');
    } catch (error) {
      dispatch({
        type: CART_ACTIONS.FETCH_ERROR,
        payload: error.response?.data?.message || 'Failed to fetch cart',
      });
    }
  };

  const addToCart = async (productId, quantity = 1) => {
    try {
      dispatch({ type: CART_ACTIONS.SET_LOADING, payload: true });
      await cartAPI.addItem(productId, quantity);
      await fetchCart(); // Refresh cart
      toast.success('Item added to cart');
      return { success: true };
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to add item to cart';
      dispatch({
        type: CART_ACTIONS.FETCH_ERROR,
        payload: message,
      });
      toast.error(message);
      return { success: false, error: message };
    }
  };

  const updateCartItem = async (productId, quantity) => {
    console.log('CartContext: updateCartItem called with:', { productId, quantity });
    try {
      dispatch({ type: CART_ACTIONS.SET_LOADING, payload: true });
      console.log('CartContext: Making API call to update item');
      const response = await cartAPI.updateItem(productId, quantity);
      console.log('CartContext: API response:', response);
      await fetchCart(); // Refresh cart
      toast.success('Cart updated');
      return { success: true };
    } catch (error) {
      console.error('CartContext: Update item error:', error);
      const message = error.response?.data?.message || 'Failed to update cart';
      dispatch({
        type: CART_ACTIONS.FETCH_ERROR,
        payload: message,
      });
      toast.error(message);
      return { success: false, error: message };
    }
  };

  const removeFromCart = async (productId) => {
    console.log('CartContext: removeFromCart called with:', productId);
    try {
      dispatch({ type: CART_ACTIONS.SET_LOADING, payload: true });
      console.log('CartContext: Making API call to remove item');
      const response = await cartAPI.removeItem(productId);
      console.log('CartContext: API response:', response);
      
      // Small delay to ensure DB is updated
      await new Promise(resolve => setTimeout(resolve, 300));
      
      // Fetch cart to refresh state
      console.log('CartContext: Fetching cart to refresh state...');
      await fetchCart();
      console.log('CartContext: Cart refreshed successfully');
      return { success: true };
    } catch (error) {
      console.error('CartContext: Remove item error:', error);
      const message = error.response?.data?.message || 'Failed to remove item';
      dispatch({
        type: CART_ACTIONS.FETCH_ERROR,
        payload: message,
      });
      toast.error(message);
      return { success: false, error: message };
    }
  };

  const clearCart = async () => {
    try {
      dispatch({ type: CART_ACTIONS.SET_LOADING, payload: true });
      await cartAPI.clear();
      dispatch({ type: CART_ACTIONS.CLEAR_CART });
      toast.success('Cart cleared');
      return { success: true };
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to clear cart';
      dispatch({
        type: CART_ACTIONS.FETCH_ERROR,
        payload: message,
      });
      toast.error(message);
      return { success: false, error: message };
    }
  };

  const applyCoupon = async (couponCode) => {
    try {
      dispatch({ type: CART_ACTIONS.SET_LOADING, payload: true });
      await cartAPI.applyCoupon(couponCode);
      await fetchCart(); // Refresh cart
      toast.success('Coupon applied successfully');
      return { success: true };
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to apply coupon';
      dispatch({
        type: CART_ACTIONS.FETCH_ERROR,
        payload: message,
      });
      toast.error(message);
      return { success: false, error: message };
    }
  };

  const removeCoupon = async (couponCode) => {
    try {
      dispatch({ type: CART_ACTIONS.SET_LOADING, payload: true });
      await cartAPI.removeCoupon(couponCode);
      await fetchCart(); // Refresh cart
      toast.success('Coupon removed');
      return { success: true };
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to remove coupon';
      dispatch({
        type: CART_ACTIONS.FETCH_ERROR,
        payload: message,
      });
      toast.error(message);
      return { success: false, error: message };
    }
  };

  // Calculate cart total
  const getCartTotal = () => {
    // Try different possible sources for the subtotal
    return state.calculatedSubtotal || 
           state.totals?.subtotal || 
           state.items?.reduce((total, item) => {
             const price = item.priceAtAddition || item.product?.price?.original || 0;
             return total + (price * item.quantity);
           }, 0) || 0;
  };

  const value = {
    ...state,
    // Provide both naming conventions for compatibility
    cartItems: state.items,
    updateQuantity: updateCartItem,
    fetchCart,
    addToCart,
    updateCartItem,
    removeFromCart,
    clearCart,
    applyCoupon,
    removeCoupon,
    getCartTotal,
  };

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  );
};

export default CartContext;