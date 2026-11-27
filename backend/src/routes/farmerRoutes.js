const express = require('express');
const router = express.Router();
const {
  getDashboard,
  createProduct,
  updateProduct,
  deleteProduct,
  resubmitProduct,
  getMyProducts,
  getProductBids,
  selectWinningBid,
  getEarnings,
} = require('../controllers/farmerController');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate);
router.use(authorize('FARMER', 'ADMIN'));

router.get('/dashboard', getDashboard);
router.post('/products', createProduct);
router.get('/products', getMyProducts);
router.get('/my-products', getMyProducts);
router.put('/products/:id', updateProduct);
router.delete('/products/:id', deleteProduct);
router.put('/products/:id/resubmit', resubmitProduct);
router.get('/products/:id/bids', getProductBids);
router.post('/select-bid', selectWinningBid);
router.get('/earnings', getEarnings);

module.exports = router;
