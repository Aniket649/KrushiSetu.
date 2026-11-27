import api from './api';

export const productApi = {
  getProducts: (params = {}) => api.get('/products', { params }),
  getProductById: (id) => api.get(`/products/${id}`),
  createProduct: (productData) => api.post('/farmers/products', productData),
  updateProduct: (id, productData) => api.put(`/farmers/products/${id}`, productData),
  deleteProduct: (id) => api.delete(`/farmers/products/${id}`),
  resubmitProduct: (id) => api.put(`/farmers/products/${id}/resubmit`),
  getMyProducts: (params = {}) => api.get('/farmers/products', { params }),
  getFarmerDashboard: () => api.get('/farmers/dashboard'),
  getFarmerEarnings: () => api.get('/farmers/earnings'),
};

export default productApi;
