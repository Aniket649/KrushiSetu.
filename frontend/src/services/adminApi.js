import api from './api';

export const adminApi = {
  // 1. Dashboard & Analytics
  getMetrics: () => api.get('/admin/metrics'),
  getDashboard: () => api.get('/admin/dashboard'),
  getAnalytics: (timeframe = '30d') => api.get(`/admin/analytics?timeframe=${timeframe}`),

  // 2. User & Customer Management
  getAllUsers: (params = {}) => api.get('/admin/users', { params }),
  getUserById: (id) => api.get(`/admin/users/${id}`),
  toggleUserStatus: (id) => api.put(`/admin/users/${id}/toggle-status`),
  getAllCustomers: (params = {}) => api.get('/admin/customers', { params }),

  // 3. Farmer Verification
  getAllFarmers: (params = {}) => api.get('/admin/farmers', { params }),
  getPendingFarmers: () => api.get('/admin/farmers/pending'),
  verifyFarmer: (id, action, remarks = '') =>
    api.put(`/admin/farmers/${id}/verify`, { action, remarks }),

  // 4. Buyer Verification & Intelligence
  getAllBuyers: (params = {}) => api.get('/admin/buyers', { params }),
  getPendingBuyers: () => api.get('/admin/buyers/pending'),
  verifyBuyer: (id, action, remarks = '') =>
    api.put(`/admin/buyers/${id}/verify`, { action, remarks }),
  getBuyerIntelligence: () => api.get('/admin/buyer-intelligence'),

  // 5. Products & Quality Verification
  getAllProducts: (params = {}) => api.get('/admin/products', { params }),
  getPendingProducts: () => api.get('/admin/pending-products'),
  getProductById: (id) => api.get(`/admin/products/${id}`),
  verifyProduct: (id, action, rejectionReason = '') =>
    api.put(`/admin/products/${id}/verify`, { action, rejectionReason }),

  // 6. Auctions & Bids
  getAllAuctions: (params = {}) => api.get('/admin/auctions', { params }),
  getAuctionDetails: (id) => api.get(`/admin/auctions/${id}`),
  getAllBids: (params = {}) => api.get('/admin/bids', { params }),

  // 7. Risk Center & Auction Guardian
  getRiskCenter: () => api.get('/admin/risk-monitor'),
  handleRiskAction: (id, action, notes = '') =>
    api.put(`/admin/risk-monitor/${id}/action`, { action, notes }),

  // 8. Intelligence (Recommendations, Price, Demand)
  getRecommendationsAudit: () => api.get('/admin/recommendations'),
  getPriceIntelligence: () => api.get('/admin/price-intelligence'),
  getDemandForecast: () => api.get('/admin/demand-forecast'),

  // 9. Operations (Orders, Payments, Logistics, Deliveries)
  getAllOrders: (params = {}) => api.get('/admin/orders', { params }),
  getAllPayments: (params = {}) => api.get('/admin/payments', { params }),
  getLogistics: () => api.get('/admin/logistics'),
  getAllDeliveries: (params = {}) => api.get('/admin/deliveries', { params }),

  // 10. Trust & Support (Complaints, Reviews, Traceability)
  getAllComplaints: (params = {}) => api.get('/admin/complaints', { params }),
  resolveComplaint: (id, status, adminNotes = '', resolutionSummary = '') =>
    api.put(`/admin/complaints/${id}/resolve`, { status, adminNotes, resolutionSummary }),
  getAllReviews: (params = {}) => api.get('/admin/reviews', { params }),
  moderateReview: (id, action) => api.put(`/admin/reviews/${id}/moderate`, { action }),
  getTraceability: (query = '') => api.get(`/admin/traceability?query=${query}`),

  // 11. System (Audit Logs & Health)
  getAuditLogs: (params = {}) => api.get('/admin/audit-logs', { params }),
  getSystemHealth: () => api.get('/admin/system-health'),
};

export default adminApi;
