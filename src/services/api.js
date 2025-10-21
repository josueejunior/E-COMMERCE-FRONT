import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// Create axios instance
const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Request interceptor to add auth token
api.interceptors.request.use(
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

// Response interceptor to handle errors
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            localStorage.removeItem('token');
            window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);

// Auth API
export const authAPI = {
    login: (email, password) => api.post('/auth/login', { email, password }),
    register: (name, email, password) => api.post('/auth/register', { name, email, password }),
    getProfile: () => api.get('/auth/profile'),
    updateProfile: (data) => api.put('/auth/profile', data),
    changePassword: (currentPassword, newPassword) =>
        api.post('/auth/change-password', { currentPassword, newPassword }),
};

// Products API
export const productsAPI = {
    getProducts: (params = {}) => api.get('/products', { params }),
    getProduct: (id) => api.get(`/products/${id}`),
    getCategories: () => api.get('/products/categories/list'),
    getBrands: () => api.get('/products/brands/list'),
    addReview: (productId, rating, comment) =>
        api.post(`/products/${productId}/reviews`, { rating, comment }),
};

// Cart API
export const cartAPI = {
    getCart: () => api.get('/cart'),
    addToCart: (productId, quantity) =>
        api.post('/cart/add', { productId, quantity }),
    updateCartItem: (productId, quantity) =>
        api.put('/cart/update', { productId, quantity }),
    removeFromCart: (productId) => api.delete(`/cart/remove/${productId}`),
    clearCart: () => api.delete('/cart/clear'),
    getCartCount: () => api.get('/cart/count'),
};

// Orders API
export const ordersAPI = {
    getOrders: (params = {}) => api.get('/orders', { params }),
    getOrder: (id) => api.get(`/orders/${id}`),
    createOrder: (orderData) => api.post('/orders', orderData),
    processPayment: (orderId) => api.post(`/orders/${orderId}/pay`),
    updatePayment: (orderId, paymentData) => api.put(`/orders/${orderId}/pay`, paymentData),
};

// Admin API
export const adminAPI = {
    // Products
    createProduct: (productData) => api.post('/products', productData),
    updateProduct: (id, productData) => api.put(`/products/${id}`, productData),
    deleteProduct: (id) => api.delete(`/products/${id}`),

    // Orders
    getAllOrders: (params = {}) => api.get('/orders/admin/all', { params }),
    updateOrderStatus: (id, status, trackingNumber) =>
        api.put(`/orders/${id}/status`, { status, trackingNumber }),
    markAsDelivered: (id) => api.put(`/orders/${id}/deliver`),

    // Users
    getUsers: (params = {}) => api.get('/users', { params }),
    getUser: (id) => api.get(`/users/${id}`),
    updateUser: (id, userData) => api.put(`/users/${id}`, userData),
    deleteUser: (id) => api.delete(`/users/${id}`),
    getUserOrders: (id, params = {}) => api.get(`/users/${id}/orders`, { params }),
    getUserStats: () => api.get('/users/stats/overview'),
};

export default api;
