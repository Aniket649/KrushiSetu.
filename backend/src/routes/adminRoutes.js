const express = require('express');
const router = express.Router();
const {
  getDashboardMetrics,
  getAnalytics,
  getAllUsers,
  getUserById,
  toggleUserStatus,
  getAllFarmers,
  getPendingFarmers,
  verifyFarmer,
  getAllBuyers,
  getPendingBuyers,
  verifyBuyer,
  getBuyerIntelligenceOverview,
  getAllCustomers,
  getAllProducts,
  getPendingProducts,
  getProductById,
  verifyProduct,
  getAllAuctions,
  getAuctionInspectionDetails,
  getAllBids,
  getRiskCenterData,
  handleRiskAlertAction,
  getRecommendationsAudit,
  getPriceIntelligenceOverview,
  getDemandForecast,
  getLogisticsOverview,
  getAllOrdersAdmin,
  getAllPayments,
  getAllDeliveries,
  getAllComplaints,
  resolveComplaint,
  getAllReviews,
  moderateReview,
  getProduceTraceability,
  getAuditLogs,
  getSystemHealth,
} = require('../controllers/adminController');
const { authenticate, authorize } = require('../middleware/auth');

// Strict server-side authorization: JWT authentication + ADMIN role check
router.use(authenticate);
router.use(authorize('ADMIN'));

// 1. Dashboard & Executive Analytics
router.get('/metrics', getDashboardMetrics);
router.get('/dashboard', getDashboardMetrics);
router.get('/analytics', getAnalytics);

// 2. User & Customer Management
router.get('/users', getAllUsers);
router.get('/users/:id', getUserById);
router.put('/users/:id/toggle-status', toggleUserStatus);
router.get('/customers', getAllCustomers);

// 3. Farmer Verification
router.get('/farmers', getAllFarmers);
router.get('/farmers/pending', getPendingFarmers);
router.put('/farmers/:id/verify', verifyFarmer);

// 4. Buyer Verification & Intelligence
router.get('/buyers', getAllBuyers);
router.get('/buyers/pending', getPendingBuyers);
router.put('/buyers/:id/verify', verifyBuyer);
router.get('/buyer-intelligence', getBuyerIntelligenceOverview);

// 5. Products & Listings Verification
router.get('/products', getAllProducts);
router.get('/pending-products', getPendingProducts);
router.get('/products/:id', getProductById);
router.put('/products/:id/verify', verifyProduct);

// 6. Marketplace Auctions & Bids
router.get('/auctions', getAllAuctions);
router.get('/auctions/:id', getAuctionInspectionDetails);
router.get('/bids', getAllBids);

// 7. Auction Guardian Risk Center
router.get('/fraud-alerts', getRiskCenterData);
router.get('/risk-monitor', getRiskCenterData);
router.put('/risk-monitor/:id/action', handleRiskAlertAction);

// 8. Intelligence & Decision Audits
router.get('/recommendations', getRecommendationsAudit);
router.get('/price-intelligence', getPriceIntelligenceOverview);
router.get('/demand-forecast', getDemandForecast);

// 9. Operations (Orders, Payments, Logistics, Deliveries)
router.get('/orders', getAllOrdersAdmin);
router.get('/payments', getAllPayments);
router.get('/logistics', getLogisticsOverview);
router.get('/deliveries', getAllDeliveries);

// 10. Trust & Support (Complaints, Reviews, Traceability)
router.get('/complaints', getAllComplaints);
router.put('/complaints/:id/resolve', resolveComplaint);
router.get('/reviews', getAllReviews);
router.put('/reviews/:id/moderate', moderateReview);
router.get('/traceability', getProduceTraceability);

// 11. System Health & Audit Trail
router.get('/audit-logs', getAuditLogs);
router.get('/system-health', getSystemHealth);

module.exports = router;
