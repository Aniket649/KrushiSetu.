const express = require('express');
const router = express.Router();
const rateLimit = require('express-rate-limit');
const jwt = require('jsonwebtoken');
const assistantController = require('../controllers/assistantController');

// Rate limiting for assistant queries
const assistantLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 60, // 60 queries per 15 min per IP
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many requests to KrishiSevak assistant from this IP. Please wait a few moments before asking again.',
  },
});

// Optional auth helper to safely identify authenticated farmers/buyers for order lookups
const optionalAuth = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.split(' ')[1];
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.user = decoded;
    } catch (e) {
      // Ignore invalid or expired token for optional assistant context
    }
  }
  next();
};

// POST /api/assistant/chat
router.post('/chat', assistantLimiter, optionalAuth, assistantController.handleChat);

module.exports = router;
