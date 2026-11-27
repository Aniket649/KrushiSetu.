import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor: Attach JWT token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('krushi_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor: Handle 401 unauth
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    if (error.response?.status === 401) {
      // Clear token if token is invalid or expired
      if (localStorage.getItem('krushi_token')) {
        localStorage.removeItem('krushi_token');
        localStorage.removeItem('krushi_user');
        window.dispatchEvent(new Event('authChange'));
      }
    }
    return Promise.reject(error.response?.data || error);
  }
);

export default api;
