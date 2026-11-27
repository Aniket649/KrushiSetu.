const express = require('express');
const router = express.Router();
const {
  getCustomerDashboard,
  getCart,
  updateCart,
  addToCart,
  removeFromCart,
  clearCart,
} = require('../controllers/customerController');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate);

router.get('/dashboard', authorize('CUSTOMER'), getCustomerDashboard);
router.get('/cart', authorize('CUSTOMER'), getCart);
router.post('/cart', authorize('CUSTOMER'), addToCart);
router.put('/cart', authorize('CUSTOMER'), updateCart);
router.delete('/cart/:productId', authorize('CUSTOMER'), removeFromCart);
router.delete('/cart', authorize('CUSTOMER'), clearCart);

module.exports = router;
