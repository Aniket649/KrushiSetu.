const express = require('express');
const router = express.Router();
const {
  getDashboard,
  getMyBids,
  getWonBids,
  placeBidRest,
} = require('../controllers/traderController');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate);
router.use(authorize('TRADER', 'BUYER', 'ADMIN'));

router.get('/dashboard', getDashboard);
router.get('/bids', getMyBids);
router.get('/won-bids', getWonBids);
router.post('/bid', placeBidRest);

module.exports = router;
