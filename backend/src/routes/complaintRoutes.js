const express = require('express');
const router = express.Router();
const {
  createComplaint,
  getMyComplaints,
} = require('../controllers/complaintController');
const { authenticate } = require('../middleware/auth');

router.use(authenticate);

router.post('/', createComplaint);
router.get('/my', getMyComplaints);

module.exports = router;
