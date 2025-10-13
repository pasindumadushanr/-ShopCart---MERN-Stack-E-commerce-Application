import React, { createContext, useReducer, useEffect } from 'react';
import { authAPI } from '../services/api';
import toast from 'react-hot-toast';

// Auth Context
const AuthContext = createContext();

// Auth Actions
const AUTH_ACTIONS = {
  LOGIN_START: 'LOGIN_START',
  LOGIN_SUCCESS: 'LOGIN_SUCCESS',
  LOGIN_FAILURE: 'LOGIN_FAILURE',
  LOGOUT: 'LOGOUT',
  UPDATE_USER: 'UPDATE_USER',
  SET_LOADING: 'SET_LOADING',
};

// Initial state
const initialState = {
  user: null,
  isAuthenticated: false,
  loading: true,
  error: null,
};

// Auth reducer
const authReducer = (state, action) => {
  switch (action.type) {
    case AUTH_ACTIONS.LOGIN_START:
      return {
        ...state,
        loading: true,
        error: null,
      };

    case AUTH_ACTIONS.LOGIN_SUCCESS:
      console.log('AUTH_ACTIONS.LOGIN_SUCCESS dispatched with user:', action.payload);
      return {
        ...state,
        user: action.payload,
        isAuthenticated: true,
        loading: false,
        error: null,
      };

    case AUTH_ACTIONS.LOGIN_FAILURE:
      return {
        ...state,
        user: null,
        isAuthenticated: false,
        loading: false,
        error: action.payload,
      };

    case AUTH_ACTIONS.LOGOUT:
      return {
        ...state,
        user: null,
        isAuthenticated: false,
        loading: false,
        error: null,
      };

    case AUTH_ACTIONS.UPDATE_USER:
      return {
        ...state,
        user: { ...state.user, ...action.payload },
      };

    case AUTH_ACTIONS.SET_LOADING:
      return {
        ...state,
        loading: action.payload,
      };

    default:
      return state;
  }
};

// Auth Provider
export const AuthProvider = ({ children }) => {
  const [state, dispatch] = useReducer(authReducer, initialState);

  // Check authentication status on app load
  useEffect(() => {
    const storedToken = localStorage.getItem('token');
    
    // Only check auth if we have a token OR if we have cookies (for OAuth users)
    const hasCookies = document.cookie.includes('token=');
    
    if (!storedToken && !hasCookies) {
      console.log('No token in localStorage and no auth cookies, skipping auth check');
      dispatch({ type: AUTH_ACTIONS.LOGIN_FAILURE, payload: null });
      return;
    }
    
    // If we have cookies but no localStorage token, extract token from cookies (OAuth case)
    if (!storedToken && hasCookies) {
      console.log('Found auth cookies but no localStorage token, extracting token...');
      const getCookieValue = (name) => {
        const value = `; ${document.cookie}`;
        const parts = value.split(`; ${name}=`);
        if (parts.length === 2) return parts.pop().split(';').shift();
        return null;
      };
      
      const cookieToken = getCookieValue('token');
      if (cookieToken) {
        console.log('Extracted token from cookie, storing in localStorage');
        localStorage.setItem('token', cookieToken);
      }
    }
    
    // Now check auth
    checkAuth();
  }, []); // Empty dependency array to run only once

  const checkAuth = async () => {
    try {
      console.log('=== AUTH CHECK DEBUG ===');
      const storedToken = localStorage.getItem('token');
      console.log('Token in localStorage:', storedToken ? `${storedToken.slice(0, 20)}...` : 'None');
      
      // Don't make API call if no token available
      if (!storedToken) {
        console.log('No token available, cannot check auth');
        dispatch({ type: AUTH_ACTIONS.LOGIN_FAILURE, payload: null });
        return null;
      }
      
      // Try to get profile with available token
      dispatch({ type: AUTH_ACTIONS.SET_LOADING, payload: true });
      const response = await authAPI.getProfile();
      console.log('Auth check successful:', response.data);
      
      dispatch({
        type: AUTH_ACTIONS.LOGIN_SUCCESS,
        payload: response.data.data.user,
      });
      console.log('checkAuth: Successfully dispatched LOGIN_SUCCESS, returning user:', response.data.data.user);
      return response.data.data.user;
    } catch (error) {
      // Only log error in development, don't spam in production
      if (import.meta.env.DEV) {
        console.log('Auth check failed:', error.message);
        console.log('Error details:', error.response?.data);
      }
      
      // Only clear localStorage token and logout for authentication errors (401)
      if (error.response?.status === 401) {
        console.log('Authentication failed - clearing token and logging out');
        localStorage.removeItem('token');
        dispatch({ type: AUTH_ACTIONS.LOGIN_FAILURE, payload: null });
      } else {
        // For other errors (network, server), just stop loading but don't logout
        console.log('Non-auth error during auth check - keeping current state');
        dispatch({ type: AUTH_ACTIONS.SET_LOADING, payload: false });
      }
      
      // Don't throw error to prevent infinite loops
      return null;
    }
  };

  const login = async (credentials) => {
    try {
      dispatch({ type: AUTH_ACTIONS.LOGIN_START });
      const response = await authAPI.login(credentials);
      
      const { user, token } = response.data.data;
      
      // Store token in localStorage as backup
      if (token) {
        localStorage.setItem('token', token);
      }

      dispatch({
        type: AUTH_ACTIONS.LOGIN_SUCCESS,
        payload: user,
      });

      toast.success('Login successful!');
      return { success: true };
    } catch (error) {
      const message = error.response?.data?.message || 'Login failed';
      dispatch({
        type: AUTH_ACTIONS.LOGIN_FAILURE,
        payload: message,
      });
      toast.error(message);
      return { success: false, error: message };
    }
  };

  const register = async (userData) => {
    try {
      dispatch({ type: AUTH_ACTIONS.LOGIN_START });
      const response = await authAPI.register(userData);
      
      const { user, token } = response.data.data;
      
      // Store token in localStorage as backup
      if (token) {
        localStorage.setItem('token', token);
      }

      dispatch({
        type: AUTH_ACTIONS.LOGIN_SUCCESS,
        payload: user,
      });

      toast.success('Registration successful!');
      return { success: true };
    } catch (error) {
      const message = error.response?.data?.message || 'Registration failed';
      dispatch({
        type: AUTH_ACTIONS.LOGIN_FAILURE,
        payload: message,
      });
      toast.error(message);
      return { success: false, error: message };
    }
  };

  const logout = async () => {
    try {
      await authAPI.logout();
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      localStorage.removeItem('token');
      dispatch({ type: AUTH_ACTIONS.LOGOUT });
      toast.success('Logged out successfully');
    }
  };

  const updateProfile = async (userData) => {
    try {
      const response = await authAPI.updateProfile(userData);
      dispatch({
        type: AUTH_ACTIONS.UPDATE_USER,
        payload: response.data.data.user,
      });
      toast.success('Profile updated successfully');
      return { success: true };
    } catch (error) {
      const message = error.response?.data?.message || 'Profile update failed';
      toast.error(message);
      return { success: false, error: message };
    }
  };

  const value = {
    ...state,
    login,
    register,
    logout,
    updateProfile,
    checkAuth,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

// Named export for the context
export { AuthContext };
// Default export for the provider  
export default AuthContext;