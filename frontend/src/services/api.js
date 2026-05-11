import axios from 'axios';

const API = axios.create({
    baseURL: import.meta.env.VITE_API_URL || `http://${window.location.hostname}:5000/api`,
});

API.interceptors.request.use((req) => {
    const token = sessionStorage.getItem('token');
    if (token) {
        try {
            // Try to parse if it's a JSON string
            req.headers.Authorization = `Bearer ${JSON.parse(token)}`;
        } catch (error) {
            // If parse fails, use the token as is (legacy/raw string)
            req.headers.Authorization = `Bearer ${token}`;
        }
    }
    return req;
});

// Auth Services
export const login = (formData) => API.post('/auth/login', formData);
export const register = (formData) => API.post('/auth/register', formData);
export const verifyOtp = (data) => API.post('/auth/verify-otp', data);
export const fetchUsers = () => API.get('/users');
export const deleteUser = (id) => API.delete(`/users/${id}`);
export const forgotPassword = (email) => API.post('/auth/forgot-password', { email });
export const resetPassword = (data) => API.post('/auth/reset-password', data);
export const createDeliveryUser = (userData) => API.post('/auth/create-delivery', userData);

// Product Services
export const fetchProducts = () => API.get('/products');
export const fetchProductById = (id) => API.get(`/products/${id}`);
export const createProduct = (productData) => API.post('/products', productData);
export const deleteProduct = (id) => API.delete(`/products/${id}`);

// Order Services
export const createOrder = (orderData) => API.post('/orders', orderData);
export const fetchMyOrders = () => API.get('/orders/myorders');
export const fetchFarmerOrders = () => API.get('/orders/farmer');
export const markOrderReady = (id) => API.put(`/orders/${id}/ready`);
export const fetchOrderById = (id) => API.get(`/orders/${id}`);

// AI Services
export const chatWithAI = (message, image) => API.post('/ai/chat', { message, image });

// Field Services
export const saveField = (fieldData) => API.post('/fields', fieldData);
export const fetchMyFields = () => API.get('/fields');
export const fetchAllFields = () => API.get('/fields/all');
export const deleteField = (id) => API.delete(`/fields/${id}`);

// Machinery Services
export const fetchMachinery = (params) => API.get('/machinery', { params });
export const fetchMachineryById = (id) => API.get(`/machinery/${id}`);
export const createMachinery = (data) => API.post('/machinery', data);
export const deleteMachinery = (id) => API.delete(`/machinery/${id}`);

export default API;
