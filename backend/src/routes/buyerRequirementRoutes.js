const express = require('express');
const { authenticate, authorize } = require('../middleware/auth');
const { listRequirements, getRequirement, createRequirement, updateRequirement, deleteRequirement } = require('../controllers/buyerRequirementController');

const router = express.Router();
router.use(authenticate);
router.use(authorize('BUYER', 'TRADER', 'ADMIN'));
router.get('/', listRequirements);
router.post('/', createRequirement);
router.get('/:id', getRequirement);
router.put('/:id', updateRequirement);
router.delete('/:id', deleteRequirement);

module.exports = router;