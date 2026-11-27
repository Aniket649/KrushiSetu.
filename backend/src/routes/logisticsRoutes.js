const express = require('express');
const router = express.Router();
const logisticsController = require('../controllers/logisticsController');
const { authenticate } = require('../middleware/auth');

router.get('/cold-storages', logisticsController.getColdStorages);
router.get('/cold-storages/:id', logisticsController.getColdStorageById);
router.get('/vehicles', logisticsController.getVehiclesFleet);
router.get('/aggregation-plan', logisticsController.getOrderAggregationPlan);

// Protected routes
router.post('/book-storage', authenticate, logisticsController.bookColdStorage);
router.post('/book-vehicle', authenticate, logisticsController.bookVehicle);
router.get('/my-bookings', authenticate, logisticsController.getMyBookings);

module.exports = router;
