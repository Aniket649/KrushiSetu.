const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema(
  {
    orderNumber: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true,
      index: true,
    },
    farmerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    buyerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    bidId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Bid',
      default: null,
    },
    quantity: {
      type: Number,
      required: true,
    },
    unit: {
      type: String,
      required: true,
    },
    unitPrice: {
      type: Number,
      required: true,
    },
    totalAmount: {
      type: Number,
      required: true,
    },
    platformFee: {
      type: Number,
      default: 0,
    },
    finalAmount: {
      type: Number,
      required: true,
    },
    deliveryMode: {
      type: String,
      enum: ['PICKUP', 'DELIVERY'],
      default: 'DELIVERY',
    },
    deliveryAddress: {
      recipientName: String,
      mobile: String,
      addressLine: String,
      city: String,
      district: String,
      state: String,
      pincode: String,
    },
    paymentStatus: {
      type: String,
      enum: ['PENDING_PAYMENT', 'PAID', 'FAILED', 'REFUNDED'],
      default: 'PENDING_PAYMENT',
      index: true,
    },
    orderStatus: {
      type: String,
      enum: [
        'PENDING_PAYMENT',
        'PAID',
        'PROCESSING',
        'READY_FOR_DELIVERY',
        'DISPATCHED',
        'DELIVERED',
        'COMPLETED',
        'CANCELLED',
      ],
      default: 'PENDING_PAYMENT',
      index: true,
    },
    orderDate: {
      type: Date,
      default: Date.now,
    },
    completedAt: {
      type: Date,
    },
    cancellationReason: {
      type: String,
      default: '',
    },
    farmerRated: {
      type: Boolean,
      default: false,
    },
    buyerRated: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

orderSchema.index({ farmerId: 1, orderStatus: 1 });
orderSchema.index({ buyerId: 1, orderStatus: 1 });

module.exports = mongoose.model('Order', orderSchema);
