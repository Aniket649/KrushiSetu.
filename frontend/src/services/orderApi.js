import api from './api';

export const orderApi = {
  getOrders: (params = {}) => api.get('/orders', { params }),
  getOrderById: (id) => api.get(`/orders/${id}`),
  createDirectOrder: (orderData) => api.post('/orders', orderData),
  updateOrderStatus: (id, statusData) => api.put(`/orders/${id}/status`, statusData),
  cancelOrder: (id, reason) => api.put(`/orders/${id}/cancel`, { reason }),
};

export default orderApi;
