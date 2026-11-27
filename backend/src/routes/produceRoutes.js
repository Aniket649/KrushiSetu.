const express = require('express');
const { authenticate, authorize } = require('../middleware/auth');
const { listProduce, getProduce, createProduce, updateProduce, deleteProduce } = require('../controllers/produceController');

const router = express.Router();
router.get('/', (req, res, next) => {
  if (req.headers.authorization) return authenticate(req, res, () => listProduce(req, res, next));
  return listProduce(req, res, next);
});
router.get('/:id', (req, res, next) => {
  if (req.headers.authorization) return authenticate(req, res, () => getProduce(req, res, next));
  return getProduce(req, res, next);
});
router.use(authenticate);
router.use(authorize('FARMER', 'ADMIN'));
router.post('/', createProduce);
router.put('/:id', updateProduce);
router.delete('/:id', deleteProduce);

module.exports = router;