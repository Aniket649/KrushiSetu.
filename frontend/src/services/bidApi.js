import api from './api';

export const bidApi = {
  placeBidRest: (productId, bidAmount) => api.post('/traders/bid', { productId, bidAmount }),
  getProductBids: (productId) => api.get(`/farmers/products/${productId}/bids`),
  selectWinningBid: (productId, bidId) => api.post('/farmers/select-bid', { productId, bidId }),
  getTraderDashboard: () => api.get('/traders/dashboard'),
  getMyBids: (params = {}) => api.get('/traders/bids', { params }),
  getWonBids: () => api.get('/traders/won-bids'),
};

export default bidApi;
