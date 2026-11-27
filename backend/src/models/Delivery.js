const mongoose = require('mongoose');

const deliverySchema = new mongoose.Schema(
  {
    orderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Order',
      required: true,
      unique: true,
      index: true,
    },
    deliveryType: {
      type: String,
      enum: ['PICKUP', 'DOORSTEP_DELIVERY'],
      default: 'DOORSTEP_DELIVERY',
    },
    pickupLocation: {
      address: String,
      village: String,
      district: String,
      state: String,
      contactPerson: String,
      contactMobile: String,
    },
    deliveryLocation: {
      recipientName: String,
      mobile: String,
      addressLine: String,
      city: String,
      district: String,
      state: String,
      pincode: String,
    },
    trackingNumber: {
      type: String,
      required: true,
      unique: true,
    },
    carrierName: {
      type: String,
      default: 'KrushiSetu Direct Agri-Logistics',
    },
    vehicleNumber: {
      type: String,
      default: '',
    },
    driverName: {
      type: String,
      default: '',
    },
    driverContact: {
      type: String,
      default: '',
    },
    status: {
      type: String,
      enum: [
        'PENDING',
        'PREPARING',
        'READY_FOR_PICKUP',
        'IN_TRANSIT',
        'OUT_FOR_DELIVERY',
        'DELIVERED',
        'CANCELLED',
      ],
      default: 'PENDING',
      index: true,
    },
    deliveryOtp: {
      type: String,
      default: '4589',
    },
    otpVerified: {
      type: Boolean,
      default: false,
    },
    timeline: [
      {
        status: { type: String, required: true },
        timestamp: { type: Date, default: Date.now },
        location: { type: String, default: '' },
        note: { type: String, default: '' },
      },
    ],
    estimatedDeliveryDate: {
      type: Date,
    },
    deliveredAt: {
      type: Date,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Delivery', deliverySchema);
