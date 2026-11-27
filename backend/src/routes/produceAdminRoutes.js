const express = require('express');
const { authenticate, authorize } = require('../middleware/auth');
const { listProduce, getProduce, reviewProduce } = require('../controllers/produceController');

const router = express.Router();
router.use(authenticate);
router.use(authorize('ADMIN'));
router.get('/', (req, res, next) => listProduce({ ...req, query: { ...req.query, status: req.query.status || 'PENDING_REVIEW' } }, res, next));
router.get('/:id', getProduce);
router.put('/:id/review', reviewProduce);

module.exports = router;