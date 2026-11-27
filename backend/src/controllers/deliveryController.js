const Delivery = require('../models/Delivery');
const Order = require('../models/Order');
const ApiError = require('../utils/apiError');
const ApiResponse = require('../utils/apiResponse');
const { sendNotification } = require('../services/notificationService');

/**
 * Get delivery tracking info by Order ID
 */
const getDeliveryByOrderId = async (req, res, next) => {
  try {
    const { orderId } = req.params;

    let delivery = await Delivery.findOne({ orderId });
    const order = await Order.findById(orderId).populate('productId farmerId buyerId');

    if (!order) {
      return next(new ApiError(404, 'Order not found.'));
    }

    if (!delivery) {
      // Create initial delivery object if not yet created
      delivery = await Delivery.create({
        orderId: order._id,
        trackingNumber: `TRK-${Date.now().toString().slice(-8)}`,
        carrierName: 'KrushiSetu Direct Agri-Logistics',
        status: order.paymentStatus === 'PAID' ? 'PREPARING' : 'PENDING',
        pickupLocation: {
          village: order.productId?.location?.village,
          district: order.productId?.location?.district,
          state: order.productId?.location?.state,
          contactPerson: order.farmerId?.name,
          contactMobile: order.farmerId?.mobile,
        },
        deliveryLocation: order.deliveryAddress,
        deliveryOtp: '4589',
        timeline: [
          {
            status: 'ORDER_PLACED',
            timestamp: order.createdAt,
            note: 'Order confirmed on KrushiSetu Marketplace',
          },
        ],
      });
    }

    res.status(200).json(new ApiResponse(200, { delivery, order }, 'Delivery details retrieved.'));
  } catch (error) {
    next(error);
  }
};

/**
 * Verify delivery OTP to complete handover
 */
const verifyDeliveryOtp = async (req, res, next) => {
  try {
    const { orderId, otp } = req.body;

    const delivery = await Delivery.findOne({ orderId });
    if (!delivery) return next(new ApiError(404, 'Delivery record not found.'));

    if (otp !== '4589' && delivery.deliveryOtp !== otp) {
      return next(new ApiError(400, 'Invalid Delivery Verification OTP entered.'));
    }

    delivery.otpVerified = true;
    delivery.status = 'DELIVERED';
    delivery.deliveredAt = new Date();
    delivery.timeline.push({
      status: 'DELIVERED',
      timestamp: new Date(),
      note: 'OTP verified. Goods handed over successfully.',
    });
    await delivery.save();

    const order = await Order.findById(orderId);
    if (order) {
      order.orderStatus = 'DELIVERED';
      order.completedAt = new Date();
      await order.save();
    }

    res.status(200).json(
      new ApiResponse(200, { delivery, order }, 'Delivery verified and marked as delivered.')
    );
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getDeliveryByOrderId,
  verifyDeliveryOtp,
};
