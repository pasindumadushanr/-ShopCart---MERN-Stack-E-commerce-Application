import axios from 'axios';

// Create axios instance with base configuration
const apiClient = axios.create({
  baseURL: 'http://localhost:5000/api',
  withCredentials: true,
  timeout: 10000,
});

// Request interceptor to add auth token
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Authentication API calls
export const authAPI = {
  register: (userData) => apiClient.post('/auth/register', userData),
  login: (credentials) => apiClient.post('/auth/login', credentials),
  logout: () => apiClient.post('/auth/logout'),
  getProfile: () => apiClient.get('/auth/me'),
  updateProfile: (userData) => apiClient.put('/auth/profile', userData),
  changePassword: (passwordData) => apiClient.put('/auth/change-password', passwordData),
  
  // Address management
  addAddress: (addressData) => apiClient.post('/auth/addresses', addressData),
  updateAddress: (addressId, addressData) => apiClient.put(`/auth/addresses/${addressId}`, addressData),
  deleteAddress: (addressId) => apiClient.delete(`/auth/addresses/${addressId}`),
};

// Categories API calls
export const categoriesAPI = {
  getAll: (params = {}) => apiClient.get('/categories', { params }),
  getById: (id) => apiClient.get(`/categories/${id}`),
  create: (categoryData) => apiClient.post('/categories', categoryData),
  update: (id, categoryData) => apiClient.put(`/categories/${id}`, categoryData),
  delete: (id) => apiClient.delete(`/categories/${id}`),
};

// Products API calls
export const productsAPI = {
  getAll: (params = {}) => apiClient.get('/products', { params }),
  getById: (id) => apiClient.get(`/products/${id}`),
  getByCategory: (categoryId, params = {}) => apiClient.get(`/products/category/${categoryId}`, { params }),
  create: (productData) => apiClient.post('/products', productData),
  update: (id, productData) => apiClient.put(`/products/${id}`, productData),
  delete: (id) => apiClient.delete(`/products/${id}`),
  updateStock: (id, stockData) => apiClient.put(`/products/${id}/stock`, stockData),
};

// Cart API calls
export const cartAPI = {
  get: () => apiClient.get('/cart'),
  getSummary: () => apiClient.get('/cart/summary'),
  addItem: (productId, quantity) => apiClient.post('/cart/add', { productId, quantity }),
  updateItem: (productId, quantity) => apiClient.put('/cart/update', { productId, quantity }),
  removeItem: (productId) => apiClient.delete(`/cart/remove/${productId}`),
  clear: () => apiClient.delete('/cart/clear'),
};

// Orders API calls
export const ordersAPI = {
  getAll: (params = {}) => apiClient.get('/orders', { params }),
  getById: (id) => apiClient.get(`/orders/${id}`),
  create: (orderData) => apiClient.post('/orders', orderData),
  updateStatus: (id, status) => apiClient.put(`/orders/${id}/status`, { status }),
  cancel: (id) => apiClient.put(`/orders/${id}/cancel`),
  getStats: () => apiClient.get('/orders/stats/overview'),
};

// Upload API calls
export const uploadAPI = {
  single: (file) => {
    const formData = new FormData();
    formData.append('image', file);
    return apiClient.post('/upload/single', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  multiple: (files) => {
    const formData = new FormData();
    files.forEach(file => formData.append('images', file));
    return apiClient.post('/upload/multiple', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
};

// User Management API calls (Admin only)
export const usersAPI = {
  getAll: (params = {}) => apiClient.get('/users', { params }),
  getById: (id) => apiClient.get(`/users/${id}`),
  update: (id, userData) => apiClient.put(`/users/${id}`, userData),
  delete: (id) => apiClient.delete(`/users/${id}`),
  toggleStatus: (id) => apiClient.put(`/users/${id}/status`),
  updateRole: (id, role) => apiClient.put(`/users/${id}/role`, { role }),
  getStats: () => apiClient.get('/users/stats'),
};

// Export combined API object for convenience
export const api = {
  auth: authAPI,
  categories: categoriesAPI, 
  products: productsAPI,
  cart: cartAPI,
  orders: ordersAPI,
  upload: uploadAPI,
  users: usersAPI
};

export default api;