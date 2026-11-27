const Payment = require('../models/Payment');
const Order = require('../models/Order');
const ApiError = require('../utils/apiError');
const ApiResponse = require('../utils/apiResponse');
const paymentService = require('../services/paymentService');
const { sendNotification } = require('../services/notificationService');

/**
 * Initiate Payment intent for an order
 */
const createPaymentIntent = async (req, res, next) => {
  try {
    const { orderId, paymentMethod = 'UPI' } = req.body;
    const payerId = req.user._id;

    if (!orderId) {
      return next(new ApiError(400, 'Order ID is required.'));
    }

    const order = await Order.findById(orderId);
    if (!order) {
      return next(new ApiError(404, 'Order not found.'));
    }

    if (order.paymentStatus === 'PAID') {
      return next(new ApiError(400, 'Order is already paid.'));
    }

    const paymentIntent = await paymentService.createPaymentIntent({
      orderId,
      payerId,
      amount: order.finalAmount,
      paymentMethod,
    });

    res.status(200).json(
      new ApiResponse(200, paymentIntent, 'Payment session initialized successfully.')
    );
  } catch (error) {
    next(error);
  }
};

/**
 * Verify and execute payment (Sandbox Simulation)
 */
const verifyPayment = async (req, res, next) => {
  try {
    const {
      orderId,
      paymentMethod,
      transactionId,
      receiptNumber,
      paymentDetails,
      simulateFailure,
    } = req.body;

    const payerId = req.user._id;

    if (simulateFailure) {
      return next(new ApiError(402, 'Payment declined by bank gateway simulator.'));
    }

    const order = await Order.findById(orderId);
    if (!order) return next(new ApiError(404, 'Order not found.'));

    const result = await paymentService.verifyAndCompletePayment({
      orderId,
      payerId,
      amount: order.finalAmount,
      paymentMethod: paymentMethod || 'UPI',
      transactionId,
      receiptNumber,
      paymentDetails,
    });

    // Notify farmer of payment arrival
    sendNotification({
      userId: order.farmerId,
      type: 'PAYMENT',
      title: 'Payment Received!',
      message: `₹${order.finalAmount.toLocaleString('en-IN')} received for Order #${order.orderNumber}. Prepare the crop batch for dispatch.`,
      link: `/farmer/orders/${order._id}`,
    });

    // Notify buyer
    sendNotification({
      userId: payerId,
      type: 'PAYMENT',
      title: 'Payment Confirmed',
      message: `Your payment of ₹${order.finalAmount.toLocaleString('en-IN')} for Order #${order.orderNumber} was successful.`,
      link: `/trader/orders/${order._id}`,
    });

    res.status(200).json(new ApiResponse(200, result, 'Payment successfully verified.'));
  } catch (error) {
    next(error);
  }
};

/**
 * Get Payment Receipt / Invoice
 */
const getPaymentReceipt = async (req, res, next) => {
  try {
    const { orderId } = req.params;

    const payment = await Payment.findOne({ orderId })
      .populate('payerId', 'name mobile email')
      .populate('recipientId', 'name mobile email');

    const order = await Order.findById(orderId)
      .populate('productId', 'title category quantity unit qualityGrade')
      .populate('farmerId', 'name mobile email')
      .populate('buyerId', 'name mobile email');

    if (!payment || !order) {
      return next(new ApiError(404, 'Payment receipt or order not found.'));
    }

    res.status(200).json(
      new ApiResponse(200, { payment, order }, 'Receipt details retrieved.')
    );
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createPaymentIntent,
  verifyPayment,
  getPaymentReceipt,
};
