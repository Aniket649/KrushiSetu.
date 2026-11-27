const express = require('express');
const { listFarms, getFarm, createFarm, updateFarm, deleteFarm, measureFarm } = require('../controllers/farmController');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();
router.use(authenticate);
router.use(authorize('FARMER', 'ADMIN'));
router.get('/', listFarms);
router.post('/', createFarm);
router.get('/:id', getFarm);
router.put('/:id', updateFarm);
router.delete('/:id', deleteFarm);
router.post('/:id/measure', measureFarm);

module.exports = router;