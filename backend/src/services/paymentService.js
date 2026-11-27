const Payment = require('../models/Payment');
const Order = require('../models/Order');
const User = require('../models/User');
const { logAudit } = require('../middleware/auditLogger');

/**
 * Modular Sandbox Payment Gateway Service
 */
class PaymentGatewayService {
  /**
   * Initiate a payment session / generate payment intent
   */
  async createPaymentIntent({ orderId, payerId, amount, paymentMethod }) {
    const order = await Order.findById(orderId).populate('farmerId buyerId');
    if (!order) {
      throw new Error('Order not found for payment creation');
    }

    const transactionId = `TXN-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const receiptNumber = `REC-${new Date().getFullYear()}-${Math.floor(100000 + Math.random() * 900000)}`;

    const upiString = `upi://pay?pa=krushisetu.escrow@icici&pn=KrushiSetuEscrow&am=${amount}&tr=${transactionId}&cu=INR&tn=AgriProduceOrder_${order.orderNumber}`;

    return {
      orderId: order._id,
      orderNumber: order.orderNumber,
      amount,
      currency: 'INR',
      transactionId,
      receiptNumber,
      paymentMethod,
      upiString,
      qrCodeData: upiString,
      gatewayMode: process.env.PAYMENT_GATEWAY_ENV || 'sandbox',
      merchantName: 'KrushiSetu Digital Escrow',
      expiresInMinutes: 15,
    };
  }

  /**
   * Process & verify payment in sandbox mode
   */
  async verifyAndCompletePayment({
    orderId,
    payerId,
    amount,
    paymentMethod,
    transactionId,
    receiptNumber,
    paymentDetails = {},
  }) {
    const order = await Order.findById(orderId).populate('productId farmerId buyerId');
    if (!order) {
      throw new Error('Order not found');
    }

    if (order.paymentStatus === 'PAID') {
      throw new Error('Order is already marked as paid');
    }

    // Verify amount matches order total
    if (Math.abs(order.finalAmount - Number(amount)) > 1) {
      throw new Error(`Amount mismatch: Expected ₹${order.finalAmount}, received ₹${amount}`);
    }

    // Create payment record
    const payment = await Payment.create({
      orderId: order._id,
      payerId,
      recipientId: order.farmerId._id,
      amount: order.finalAmount,
      paymentMethod,
      transactionId: transactionId || `TXN-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`,
      receiptNumber: receiptNumber || `REC-${new Date().getFullYear()}-${Math.floor(100000 + Math.random() * 900000)}`,
      paymentDetails,
      status: 'SUCCESS',
      paidAt: new Date(),
    });

    // Update order status
    order.paymentStatus = 'PAID';
    order.orderStatus = 'PAID';
    await order.save();

    // Log audit
    await logAudit({
      userId: payerId,
      userRole: 'TRADER',
      action: 'PAYMENT_SUCCESS',
      entityType: 'Payment',
      entityId: payment._id,
      details: {
        orderId: order._id,
        orderNumber: order.orderNumber,
        amount: payment.amount,
        paymentMethod,
        transactionId: payment.transactionId,
      },
    });

    return {
      payment,
      order,
      isVerified: true,
      message: 'Payment processed and verified successfully.',
    };
  }

  /**
   * Refund payment
   */
  async processRefund(paymentId, adminUserId, reason) {
    const payment = await Payment.findById(paymentId);
    if (!payment) {
      throw new Error('Payment record not found');
    }

    if (payment.status !== 'SUCCESS') {
      throw new Error('Only successful payments can be refunded');
    }

    payment.status = 'REFUNDED';
    await payment.save();

    const order = await Order.findById(payment.orderId);
    if (order) {
      order.paymentStatus = 'REFUNDED';
      order.orderStatus = 'CANCELLED';
      order.cancellationReason = `Refunded by admin: ${reason}`;
      await order.save();
    }

    await logAudit({
      userId: adminUserId,
      userRole: 'ADMIN',
      action: 'PAYMENT_REFUNDED',
      entityType: 'Payment',
      entityId: payment._id,
      details: {
        amount: payment.amount,
        orderId: payment.orderId,
        reason,
      },
    });

    return { payment, order };
  }
}

module.exports = new PaymentGatewayService();
