const express = require('express');
const router = express.Router();
const {
  createPaymentIntent,
  verifyPayment,
  getPaymentReceipt,
} = require('../controllers/paymentController');
const { authenticate } = require('../middleware/auth');

router.use(authenticate);

router.post('/create-intent', createPaymentIntent);
router.post('/verify', verifyPayment);
router.get('/receipt/:orderId', getPaymentReceipt);

module.exports = router;
