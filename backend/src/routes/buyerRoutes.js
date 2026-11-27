const express = require('express');
const router = express.Router();
const {
  getDashboard,
  getMatchedProduce,
  getMyBids,
  getWonBids,
  placeBidRest,
} = require('../controllers/buyerController');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate);
router.use(authorize('BUYER', 'TRADER', 'ADMIN'));

router.get('/dashboard', getDashboard);
router.get('/matched-produce', getMatchedProduce);
router.get('/bids', getMyBids);
router.get('/won-bids', getWonBids);
router.post('/bid', placeBidRest);

module.exports = router;
