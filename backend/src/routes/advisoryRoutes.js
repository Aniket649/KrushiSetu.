const express = require('express');
const router = express.Router();
const advisoryController = require('../controllers/advisoryController');
const { optionalAuth } = require('../middleware/auth');

// Optional auth helper middleware
const safeOptionalAuth = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const jwt = require('jsonwebtoken');
    const token = authHeader.split(' ')[1];
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.user = decoded;
    } catch (e) {
      // Ignore invalid token for optional auth
    }
  }
  next();
};

// Routes
router.post('/diagnose-crop', safeOptionalAuth, advisoryController.diagnoseCrop);
router.get('/price-forecast', advisoryController.getPriceForecast);
router.get('/mandi-rates', advisoryController.getMandiRates);
router.post('/soil-recommendation', safeOptionalAuth, advisoryController.getSoilRecommendation);
router.get('/schemes', advisoryController.getSchemes);
router.post('/ask-sahayak', advisoryController.askAssistant);

module.exports = router;
