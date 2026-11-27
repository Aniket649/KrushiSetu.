const express = require('express');
const { authenticate, authorize } = require('../middleware/auth');
const { listAggregations, getAggregation, createFromListing, joinAggregation, placeBulkBid, listBulkBids } = require('../controllers/aggregationController');

const router = express.Router();
router.get('/', listAggregations);
router.get('/bids/mine', authenticate, authorize('BUYER', 'TRADER', 'ADMIN'), listBulkBids);
router.get('/:id', getAggregation);
router.post('/from-listing/:id', authenticate, authorize('FARMER', 'ADMIN'), createFromListing);
router.post('/:id/join', authenticate, authorize('FARMER', 'ADMIN'), joinAggregation);
router.post('/bids', authenticate, authorize('BUYER', 'TRADER', 'ADMIN'), placeBulkBid);

module.exports = router;