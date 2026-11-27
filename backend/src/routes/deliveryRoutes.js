const express = require('express');
const router = express.Router();
const {
  getDeliveryByOrderId,
  verifyDeliveryOtp,
} = require('../controllers/deliveryController');
const { authenticate } = require('../middleware/auth');

router.use(authenticate);

router.get('/order/:orderId', getDeliveryByOrderId);
router.post('/verify-otp', verifyDeliveryOtp);

module.exports = router;
