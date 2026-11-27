const ColdStorage = require('../models/ColdStorage');
const LogisticsBooking = require('../models/LogisticsBooking');

/**
 * Get all cold storage facilities
 * GET /api/logistics/cold-storages
 */
const getColdStorages = async (req, res, next) => {
  try {
    const { district, state, search } = req.query;
    const query = {};

    if (district) query['location.district'] = new RegExp(district, 'i');
    if (state) query['location.state'] = new RegExp(state, 'i');
    if (search) {
      query.$or = [
        { name: new RegExp(search, 'i') },
        { 'location.district': new RegExp(search, 'i') },
        { suitableCrops: new RegExp(search, 'i') },
      ];
    }

    const storages = await ColdStorage.find(query).sort({ rating: -1, availableCapacityMT: -1 });

    res.status(200).json({
      success: true,
      count: storages.length,
      data: storages,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get single cold storage by ID
 * GET /api/logistics/cold-storages/:id
 */
const getColdStorageById = async (req, res, next) => {
  try {
    const storage = await ColdStorage.findById(req.params.id);
    if (!storage) {
      return res.status(404).json({ success: false, message: 'Cold storage facility not found' });
    }

    res.status(200).json({
      success: true,
      data: storage,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Book Cold Storage space
 * POST /api/logistics/book-storage
 */
const bookColdStorage = async (req, res, next) => {
  try {
    const { coldStorageId, cropName, quantityQuintals, startDate, durationDays, notes } = req.body;

    const storage = await ColdStorage.findById(coldStorageId);
    if (!storage) {
      return res.status(404).json({ success: false, message: 'Cold storage not found' });
    }

    const quantityMT = quantityQuintals / 10;
    if (storage.availableCapacityMT < quantityMT) {
      return res.status(400).json({
        success: false,
        message: `Insufficient capacity. Available: ${storage.availableCapacityMT} MT`,
      });
    }

    // Deduct available capacity
    storage.availableCapacityMT = Math.max(0, storage.availableCapacityMT - quantityMT);
    await storage.save();

    const start = new Date(startDate || Date.now());
    const end = new Date(start);
    end.setDate(start.getDate() + (parseInt(durationDays) || 30));

    const totalCost = Math.round(quantityQuintals * storage.dailyRatePerQuintal * (parseInt(durationDays) || 30));

    const booking = await LogisticsBooking.create({
      userId: req.user._id,
      bookingType: 'COLD_STORAGE',
      coldStorageId,
      cropName,
      quantityQuintals,
      startDate: start,
      endDate: end,
      durationDays: parseInt(durationDays) || 30,
      pickupLocation: {
        district: req.body.pickupDistrict || storage.location.district,
        state: req.body.pickupState || storage.location.state,
      },
      dropoffLocation: {
        address: storage.location.address,
        district: storage.location.district,
        state: storage.location.state,
      },
      totalCost,
      status: 'CONFIRMED',
      notes,
    });

    res.status(201).json({
      success: true,
      message: 'Cold storage space booked successfully!',
      data: booking,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get available transport vehicles fleet
 * GET /api/logistics/vehicles
 */
const getVehiclesFleet = async (req, res, next) => {
  try {
    const fleet = [
      {
        id: 'veh-1',
        vehicleType: 'Refrigerated Reefer Van (4 Ton)',
        capacityMT: 4.0,
        temperatureControl: '-5°C to 12°C',
        ratePerKmINR: 32,
        baseChargeINR: 800,
        driverName: 'Santosh Shinde',
        driverPhone: '+91 9822334455',
        rating: 4.9,
        availableIn: 'Nashik, Pune, Mumbai',
        image: 'https://images.unsplash.com/photo-1601584115197-04ecc0da31d7?w=500&auto=format&fit=crop&q=80',
      },
      {
        id: 'veh-2',
        vehicleType: 'Eicher 14ft Open/Tarpaulin (7 Ton)',
        capacityMT: 7.0,
        temperatureControl: 'Ambient / Ventilated',
        ratePerKmINR: 28,
        baseChargeINR: 600,
        driverName: 'Gurpreet Singh',
        driverPhone: '+91 9811223344',
        rating: 4.8,
        availableIn: 'All Major Districts',
        image: 'https://images.unsplash.com/photo-1519003722824-194d4455a60c?w=500&auto=format&fit=crop&q=80',
      },
      {
        id: 'veh-3',
        vehicleType: 'Mahindra Bolero Maxi Truck (2 Ton)',
        capacityMT: 2.0,
        temperatureControl: 'Local Farm-Gate Rapid Dispatch',
        ratePerKmINR: 18,
        baseChargeINR: 400,
        driverName: 'Pravin Jadhav',
        driverPhone: '+91 9844556677',
        rating: 4.95,
        availableIn: 'Local Village & Mandi Routes',
        image: 'https://images.unsplash.com/photo-1559297434-fae8a1916a79?w=500&auto=format&fit=crop&q=80',
      },
    ];

    res.status(200).json({
      success: true,
      count: fleet.length,
      data: fleet,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Book Transport Vehicle
 * POST /api/logistics/book-vehicle
 */
const bookVehicle = async (req, res, next) => {
  try {
    const { vehicleType, cropName, quantityQuintals, pickupAddress, dropoffAddress, distanceKm, notes } = req.body;

    const dist = parseFloat(distanceKm) || 45;
    const ratePerKm = vehicleType?.includes('Reefer') ? 32 : 22;
    const totalCost = Math.round(dist * ratePerKm + 500);

    const booking = await LogisticsBooking.create({
      userId: req.user._id,
      bookingType: 'TRANSPORT_VEHICLE',
      vehicleDetails: {
        vehicleType: vehicleType || 'Mahindra Bolero Maxi Truck',
        vehicleNumber: 'MH-15-EG-' + Math.floor(1000 + Math.random() * 9000),
        driverName: 'Assigned Driver',
        driverPhone: '+91 9822099881',
      },
      cropName,
      quantityQuintals: parseFloat(quantityQuintals) || 10,
      startDate: new Date(),
      pickupLocation: { address: pickupAddress || 'Farm Gate' },
      dropoffLocation: { address: dropoffAddress || 'Nearest APMC / Cold Storage' },
      totalCost,
      status: 'CONFIRMED',
      notes,
    });

    res.status(201).json({
      success: true,
      message: 'Transport vehicle booked successfully! Driver assigned.',
      data: booking,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get user logistics bookings
 * GET /api/logistics/my-bookings
 */
const getMyBookings = async (req, res, next) => {
  try {
    const bookings = await LogisticsBooking.find({ userId: req.user._id })
      .populate('coldStorageId')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: bookings.length,
      data: bookings,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Smart Order Aggregation Engine
 * Groups compatible orders by location, destination, and vehicle capacity.
 * GET /api/logistics/aggregation-plan
 */
const getOrderAggregationPlan = async (req, res, next) => {
  try {
    const Order = require('../models/Order');
    const Product = require('../models/Product');

    const orders = await Order.find({
      orderStatus: { $in: ['PAID', 'PROCESSING', 'READY_FOR_DELIVERY', 'PENDING_PAYMENT'] },
    })
      .populate('productId')
      .populate('farmerId', 'name mobile location')
      .populate('buyerId', 'name mobile')
      .sort({ createdAt: -1 });

    const FLEET_VEHICLES = [
      { id: 'v1', type: 'Mahindra Bolero Maxi Truck', capacityQuintals: 20, ratePerKm: 18, baseRate: 400 },
      { id: 'v2', type: 'Refrigerated Reefer Van (4 Ton)', capacityQuintals: 40, ratePerKm: 32, baseRate: 800 },
      { id: 'v3', type: 'Eicher 14ft Heavy Transit (7 Ton)', capacityQuintals: 70, ratePerKm: 28, baseRate: 600 },
    ];

    // Cluster orders by region
    const clusters = {};
    orders.forEach((ord) => {
      const region = ord.productId?.location?.district || ord.deliveryAddress?.district || 'General Hub';
      if (!clusters[region]) clusters[region] = [];
      clusters[region].push(ord);
    });

    const aggregationBatches = [];

    Object.entries(clusters).forEach(([region, regionOrders], index) => {
      let currentBatch = [];
      let currentQtyQuintals = 0;
      let batchIndex = 1;

      // Select vehicle according to total regional volume
      const totalRegionKg = regionOrders.reduce((sum, o) => sum + (o.quantity || 100), 0);
      const totalRegionQuintals = Math.round(totalRegionKg / 100);

      let selectedVehicle = FLEET_VEHICLES[0];
      if (totalRegionQuintals > 40) {
        selectedVehicle = FLEET_VEHICLES[2];
      } else if (totalRegionQuintals > 20) {
        selectedVehicle = FLEET_VEHICLES[1];
      }

      regionOrders.forEach((ord) => {
        const ordQuintals = Math.max(1, Math.round((ord.quantity || 100) / 100));

        // If adding this order exceeds capacity, seal the batch and start a new one
        if (currentQtyQuintals + ordQuintals > selectedVehicle.capacityQuintals && currentBatch.length > 0) {
          const distanceKm = 120 + currentBatch.length * 15;
          const aggregatedCost = Math.round(distanceKm * selectedVehicle.ratePerKm + selectedVehicle.baseRate);
          const individualCost = Math.round(aggregatedCost * 1.35);

          aggregationBatches.push({
            batchId: `KS-AGG-${region.slice(0, 3).toUpperCase()}-${Date.now().toString().slice(-4)}-B${batchIndex}`,
            region,
            vehicle: selectedVehicle,
            ordersCount: currentBatch.length,
            totalQuantityQuintals: currentQtyQuintals,
            vehicleCapacityQuintals: selectedVehicle.capacityQuintals,
            capacityUtilizationPct: Math.min(100, Math.round((currentQtyQuintals / selectedVehicle.capacityQuintals) * 100)),
            totalDistanceKm: distanceKm,
            estimatedTransportCost: aggregatedCost,
            individualTransportCost: individualCost,
            savingsAmount: individualCost - aggregatedCost,
            savingsPercentage: '26%',
            co2SavedKg: Number((distanceKm * 0.18).toFixed(1)),
            orders: currentBatch.map((o) => ({
              orderId: o._id,
              orderNumber: o.orderNumber,
              cropTitle: o.productId?.title || 'Produce Lot',
              quantityQuintals: Math.round((o.quantity || 100) / 100),
              farmerName: o.farmerId?.name,
              farmerLocation: `${o.productId?.location?.village || ''}, ${o.productId?.location?.district || ''}`.replace(/^,\s*/, ''),
              buyerName: o.buyerId?.name,
              deliveryDistrict: o.deliveryAddress?.district,
            })),
          });

          currentBatch = [];
          currentQtyQuintals = 0;
          batchIndex++;
        }

        currentBatch.push(ord);
        currentQtyQuintals += ordQuintals;
      });

      if (currentBatch.length > 0) {
        const distanceKm = 90 + currentBatch.length * 15;
        const aggregatedCost = Math.round(distanceKm * selectedVehicle.ratePerKm + selectedVehicle.baseRate);
        const individualCost = Math.round(aggregatedCost * 1.35);

        aggregationBatches.push({
          batchId: `KS-AGG-${region.slice(0, 3).toUpperCase()}-${Date.now().toString().slice(-4)}-B${batchIndex}`,
          region,
          vehicle: selectedVehicle,
          ordersCount: currentBatch.length,
          totalQuantityQuintals: currentQtyQuintals,
          vehicleCapacityQuintals: selectedVehicle.capacityQuintals,
          capacityUtilizationPct: Math.min(100, Math.round((currentQtyQuintals / selectedVehicle.capacityQuintals) * 100)),
          totalDistanceKm: distanceKm,
          estimatedTransportCost: aggregatedCost,
          individualTransportCost: individualCost,
          savingsAmount: individualCost - aggregatedCost,
          savingsPercentage: '26%',
          co2SavedKg: Number((distanceKm * 0.18).toFixed(1)),
          orders: currentBatch.map((o) => ({
            orderId: o._id,
            orderNumber: o.orderNumber,
            cropTitle: o.productId?.title || 'Produce Lot',
            quantityQuintals: Math.max(1, Math.round((o.quantity || 100) / 100)),
            farmerName: o.farmerId?.name,
            farmerLocation: `${o.productId?.location?.village || ''}, ${o.productId?.location?.district || ''}`.replace(/^,\s*/, ''),
            buyerName: o.buyerId?.name,
            deliveryDistrict: o.deliveryAddress?.district,
          })),
        });
      }
    });

    res.status(200).json({
      success: true,
      data: {
        totalOrdersEvaluated: orders.length,
        aggregationBatchesCount: aggregationBatches.length,
        batches: aggregationBatches,
      },
      message: 'Smart order aggregation plan calculated successfully.',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getColdStorages,
  getColdStorageById,
  bookColdStorage,
  getVehiclesFleet,
  bookVehicle,
  getMyBookings,
  getOrderAggregationPlan,
};
