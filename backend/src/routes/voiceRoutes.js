const express = require('express');
const { authenticate, authorize } = require('../middleware/auth');
const { parseProduceVoice } = require('../controllers/voiceController');

const router = express.Router();
router.use(authenticate);
router.use(authorize('FARMER', 'ADMIN'));
router.post('/parse-produce', parseProduceVoice);

module.exports = router;