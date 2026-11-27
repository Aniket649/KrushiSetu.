import api from './api';

export const deliveryApi = {
  getDeliveryByOrderId: (orderId) => api.get(`/deliveries/order/${orderId}`),
  verifyDeliveryOtp: (orderId, otp) => api.post('/deliveries/verify-otp', { orderId, otp }),
};

export default deliveryApi;
