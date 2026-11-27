const express = require('express');
const router = express.Router();
const {
  getOrders,
  getOrderById,
  createDirectOrder,
  updateOrderStatus,
  cancelOrder,
} = require('../controllers/orderController');
const { authenticate } = require('../middleware/auth');

router.use(authenticate);

router.get('/', getOrders);
router.post('/', createDirectOrder);
router.get('/:id', getOrderById);
router.put('/:id/status', updateOrderStatus);
router.put('/:id/cancel', cancelOrder);

module.exports = router;
