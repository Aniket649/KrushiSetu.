import api from './api';

export const paymentApi = {
  createPaymentIntent: (orderId, paymentMethod = 'UPI') =>
    api.post('/payments/create-intent', { orderId, paymentMethod }),
  verifyPayment: (paymentData) => api.post('/payments/verify', paymentData),
  getPaymentReceipt: (orderId) => api.get(`/payments/receipt/${orderId}`),
};

export default paymentApi;
