const express = require('express');
const { authenticate, authorize } = require('../middleware/auth');
const { getMatches, getSurplus } = require('../controllers/matchController');

const router = express.Router();
router.use(authenticate);
router.use(authorize('FARMER', 'BUYER', 'TRADER', 'ADMIN'));
router.get('/produce/:id', getMatches);
router.get('/surplus/:id', getSurplus);

module.exports = router;