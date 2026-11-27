const express = require('express');
const router = express.Router();
const {
  getMarketplaceProducts,
  getProductById,
  uploadProductImages,
  getPriceIntelligence,
  getProducePassport,
} = require('../controllers/productController');
const { authenticate } = require('../middleware/auth');
const upload = require('../middleware/upload');

// Public routes
router.get('/', getMarketplaceProducts);
router.get('/price-intelligence', getPriceIntelligence);
router.get('/passport/:id', getProducePassport);
router.get('/:id', getProductById);

// Protected routes (upload images)
router.post('/upload', authenticate, upload.array('images', 5), uploadProductImages);

module.exports = router;
