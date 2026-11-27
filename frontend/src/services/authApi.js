import api from './api';

export const authApi = {
  login: (mobile, password) => api.post('/auth/login', { mobile, password }),
  register: (userData) => api.post('/auth/register', userData),
  sendOtp: (mobile) => api.post('/auth/send-otp', { mobile }),
  verifyOtp: (mobile, otp) => api.post('/auth/verify-otp', { mobile, otp }),
  getMe: () => api.get('/auth/me'),
  updateProfile: (profileData) => api.put('/auth/profile', profileData),
};

export default authApi;
