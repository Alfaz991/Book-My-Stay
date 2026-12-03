import axios from 'axios';

/**
 * Centralized Axios instance for communicating with the Book My Stay backend API.
 * Reads base URL from VITE_API_URL (defaults to http://localhost:5000/api).
 */
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor: automatically attach JWT token from localStorage
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('bms_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor: clear invalid/expired tokens cleanly
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && localStorage.getItem('bms_token')) {
      // Avoid clearing on login/register validation failures if no session existed
      const reqUrl = error.config?.url || '';
      if (!reqUrl.includes('/auth/login') && !reqUrl.includes('/auth/register')) {
        localStorage.removeItem('bms_token');
        localStorage.removeItem('bms_user');
      }
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  register: (payload) => api.post('/auth/register', payload),
  login: (payload) => api.post('/auth/login', payload),
  getMe: () => api.get('/auth/me'),
};

export const hotelAPI = {
  getAll: (params) => api.get('/hotels', { params }),
  getById: (id) => api.get(`/hotels/${id}`),
  create: (payload) => api.post('/hotels', payload),
  update: (id, payload) => api.put(`/hotels/${id}`, payload),
  remove: (id) => api.delete(`/hotels/${id}`),
};

export const bookingAPI = {
  create: (payload) => api.post('/bookings', payload),
  getMyBookings: () => api.get('/bookings/my'),
  cancel: (id) => api.put(`/bookings/${id}/cancel`),
  getAllAdmin: () => api.get('/bookings'),
};

export default api;
