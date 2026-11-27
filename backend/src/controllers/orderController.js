const Order = require('../models/Order');
const Product = require('../models/Product');
const Delivery = require('../models/Delivery');
const Payment = require('../models/Payment');
const ApiError = require('../utils/apiError');
const ApiResponse = require('../utils/apiResponse');
const { sendNotification } = require('../services/notificationService');
const { logAudit } = require('../middleware/auditLogger');

/**
 * Get orders for logged in user
 */
const getOrders = async (req, res, next) => {
  try {
    const user = req.user;
    const { status } = req.query;

    let query = {};
    if (user.role === 'FARMER') {
      query.farmerId = user._id;
    } else if (user.role === 'TRADER' || user.role === 'BUYER' || user.role === 'CUSTOMER') {
      query.buyerId = user._id;
    } // ADMIN gets all orders

    if (status) {
      query.orderStatus = status;
    }

    const orders = await Order.find(query)
      .populate('productId', 'title category images unit qualityGrade')
      .populate('farmerId', 'name mobile trustScore')
      .populate('buyerId', 'name mobile trustScore')
      .sort({ createdAt: -1 });

    res.status(200).json(new ApiResponse(200, orders, 'Orders retrieved successfully.'));
  } catch (error) {
    next(error);
  }
};

/**
 * Get single order by ID with Delivery and Payment details
 */
const getOrderById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const user = req.user;

    const order = await Order.findById(id)
      .populate('productId')
      .populate('farmerId', 'name email mobile avatar trustScore preferredLanguage')
      .populate('buyerId', 'name email mobile avatar trustScore');

    if (!order) {
      return next(new ApiError(404, 'Order not found.'));
    }

    // Role check: Only order participants or admin can view
    const isParticipant =
      order.farmerId._id.toString() === user._id.toString() ||
      order.buyerId._id.toString() === user._id.toString() ||
      user.role === 'ADMIN';

    if (!isParticipant) {
      return next(new ApiError(403, 'Unauthorized access to this order.'));
    }

    const delivery = await Delivery.findOne({ orderId: order._id });
    const payment = await Payment.findOne({ orderId: order._id });

    res.status(200).json(
      new ApiResponse(200, { order, delivery, payment }, 'Order details retrieved.')
    );
  } catch (error) {
    next(error);
  }
};

/**
 * Update order and delivery milestone
 */
const updateOrderStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status, note, carrierName, vehicleNumber, trackingNumber } = req.body;
    const user = req.user;

    const order = await Order.findById(id).populate('farmerId buyerId productId');
    if (!order) {
      return next(new ApiError(404, 'Order not found.'));
    }

    // Verify authorized role
    if (user.role === 'FARMER' && order.farmerId._id.toString() !== user._id.toString()) {
      return next(new ApiError(403, 'Unauthorized. Only the selling farmer or admin can update dispatch state.'));
    }

    order.orderStatus = status;
    if (status === 'COMPLETED' || status === 'DELIVERED') {
      order.completedAt = new Date();
    }
    await order.save();

    // Update or create delivery record
    let delivery = await Delivery.findOne({ orderId: order._id });
    if (!delivery) {
      delivery = await Delivery.create({
        orderId: order._id,
        trackingNumber: trackingNumber || `TRK-${Date.now().toString().slice(-8)}`,
        carrierName: carrierName || 'KrushiSetu Direct Logistics',
        vehicleNumber: vehicleNumber || 'MH-12-AQ-9080',
        status: status === 'PAID' ? 'PREPARING' : status === 'DISPATCHED' ? 'IN_TRANSIT' : 'PENDING',
        pickupLocation: {
          village: order.productId?.location?.village,
          district: order.productId?.location?.district,
          state: order.productId?.location?.state,
          contactPerson: order.farmerId?.name,
          contactMobile: order.farmerId?.mobile,
        },
        deliveryLocation: order.deliveryAddress,
        timeline: [{ status, timestamp: new Date(), note: note || `Order updated to ${status}` }],
      });
    } else {
      delivery.status =
        status === 'DISPATCHED'
          ? 'IN_TRANSIT'
          : status === 'DELIVERED' || status === 'COMPLETED'
          ? 'DELIVERED'
          : delivery.status;
      if (carrierName) delivery.carrierName = carrierName;
      if (vehicleNumber) delivery.vehicleNumber = vehicleNumber;
      delivery.timeline.push({
        status,
        timestamp: new Date(),
        note: note || `Status updated to ${status}`,
      });
      await delivery.save();
    }

    // Send notifications to buyer and farmer
    sendNotification({
      userId: order.buyerId._id,
      type: 'DELIVERY',
      title: `Order Update: ${status}`,
      message: `Your agricultural produce order #${order.orderNumber} is now: ${status.replace(/_/g, ' ')}.`,
      link: `/trader/orders/${order._id}`,
    });

    await logAudit({
      userId: user._id,
      userRole: user.role,
      action: `ORDER_STATUS_${status}`,
      entityType: 'Order',
      entityId: order._id,
      details: { orderNumber: order.orderNumber, status, note },
    });

    res.status(200).json(
      new ApiResponse(200, { order, delivery }, `Order status updated to ${status}.`)
    );
  } catch (error) {
    next(error);
  }
};

/**
 * Cancel Order
 */
const cancelOrder = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { reason } = req.body;
    const user = req.user;

    const order = await Order.findById(id).populate('productId farmerId buyerId');
    if (!order) return next(new ApiError(404, 'Order not found.'));

    if (['DELIVERED', 'COMPLETED'].includes(order.orderStatus)) {
      return next(new ApiError(400, 'Cannot cancel a delivered or completed order.'));
    }

    order.orderStatus = 'CANCELLED';
    order.cancellationReason = reason || 'Cancelled by user request';
    await order.save();

    // Release product status back to LIVE/APPROVED if canceled
    if (order.productId) {
      const product = await Product.findById(order.productId._id);
      if (product && product.status === 'SOLD') {
        product.status = 'LIVE';
        await product.save();
      }
    }

    await logAudit({
      userId: user._id,
      userRole: user.role,
      action: 'ORDER_CANCELLED',
      entityType: 'Order',
      entityId: order._id,
      details: { orderNumber: order.orderNumber, reason },
    });

    res.status(200).json(new ApiResponse(200, order, 'Order cancelled successfully.'));
  } catch (error) {
    next(error);
  }
};

/**
 * Create a direct retail / spot purchase order for Customer or Trader
 * POST /api/orders
 */
const createDirectOrder = async (req, res, next) => {
  try {
    const { productId, quantity, deliveryAddress } = req.body;
    const buyer = req.user;

    if (!productId) {
      return next(new ApiError(400, 'Product ID is required.'));
    }

    const product = await Product.findById(productId).populate('farmerId');
    if (!product) {
      return next(new ApiError(404, 'Product listing not found.'));
    }

    if (!['APPROVED', 'LIVE', 'BIDDING'].includes(product.status)) {
      return next(new ApiError(400, 'This product is not currently available for purchase.'));
    }

    const orderQty = parseFloat(quantity) || product.quantity;
    if (orderQty <= 0 || orderQty > product.quantity) {
      return next(new ApiError(400, `Requested quantity exceeds available stock (${product.quantity} ${product.unit}).`));
    }

    const unitPrice = product.expectedPrice || product.minBidPrice;
    const totalAmount = Math.round(unitPrice * orderQty);
    const platformFee = Math.round(totalAmount * 0.015);
    const finalAmount = totalAmount;

    const orderNumber = `ORD-RET-${Date.now().toString().slice(-6)}-${Math.floor(100 + Math.random() * 900)}`;

    const order = await Order.create({
      orderNumber,
      productId: product._id,
      farmerId: product.farmerId._id,
      buyerId: buyer._id,
      quantity: orderQty,
      unit: product.unit,
      unitPrice,
      totalAmount,
      platformFee,
      finalAmount,
      deliveryMode: 'DELIVERY',
      deliveryAddress: deliveryAddress || {
        recipientName: buyer.name,
        mobile: buyer.mobile,
        addressLine: 'Farm-to-Door Delivery Address',
        city: product.location.district,
        district: product.location.district,
        state: product.location.state,
        pincode: product.location.pincode,
      },
      paymentStatus: 'PENDING_PAYMENT',
      orderStatus: 'PENDING_PAYMENT',
    });

    // Create Initial Payment Record
    await Payment.create({
      orderId: order._id,
      paymentMethod: 'UPI',
      amount: finalAmount,
      currency: 'INR',
      status: 'PENDING',
      escrowStatus: 'HOLD',
    });

    // Create Initial Delivery Record
    await Delivery.create({
      orderId: order._id,
      trackingNumber: `TRK-${Date.now().toString().slice(-8)}`,
      carrierName: 'KrushiSetu Direct Logistics',
      vehicleNumber: 'MH-15-EG-8822',
      status: 'PENDING',
      pickupLocation: {
        village: product.location?.village,
        district: product.location?.district,
        state: product.location?.state,
        contactPerson: product.farmerId?.name,
        contactMobile: product.farmerId?.mobile,
      },
      deliveryLocation: order.deliveryAddress,
      timeline: [{ status: 'ORDER_PLACED', timestamp: new Date(), note: 'Direct purchase order initiated.' }],
    });

    // If whole quantity is purchased, mark product as SOLD
    if (orderQty >= product.quantity) {
      product.status = 'SOLD';
      await product.save();
    }

    // Send notifications
    sendNotification({
      userId: product.farmerId._id,
      type: 'ORDER',
      title: 'New Direct Farm Order!',
      message: `${buyer.name} placed a direct order for ${orderQty} ${product.unit} of ${product.title} (₹${finalAmount.toLocaleString('en-IN')}).`,
      link: `/farmer/orders`,
    });

    await logAudit({
      userId: buyer._id,
      userRole: buyer.role,
      action: 'DIRECT_ORDER_CREATED',
      entityType: 'Order',
      entityId: order._id,
      details: { orderNumber, totalAmount: finalAmount, quantity: orderQty },
    });

    res.status(201).json(new ApiResponse(201, order, 'Direct order placed successfully! Proceed to payment.'));
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getOrders,
  getOrderById,
  createDirectOrder,
  updateOrderStatus,
  cancelOrder,
};
