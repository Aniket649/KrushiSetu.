const mongoose = require('mongoose');

const logisticsBookingSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    bookingType: {
      type: String,
      enum: ['COLD_STORAGE', 'TRANSPORT_VEHICLE'],
      required: true,
    },
    coldStorageId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ColdStorage',
    },
    vehicleDetails: {
      vehicleType: { type: String }, // e.g. 'Reefer Van', '14ft Eicher Truck', 'Mini Truck'
      vehicleNumber: { type: String },
      driverName: { type: String },
      driverPhone: { type: String },
    },
    cropName: {
      type: String,
      required: true,
    },
    quantityQuintals: {
      type: Number,
      required: true,
    },
    startDate: {
      type: Date,
      required: true,
    },
    endDate: {
      type: Date,
    },
    durationDays: {
      type: Number,
      default: 1,
    },
    pickupLocation: {
      address: { type: String },
      district: { type: String },
      state: { type: String },
    },
    dropoffLocation: {
      address: { type: String },
      district: { type: String },
      state: { type: String },
    },
    totalCost: {
      type: Number,
      required: true,
    },
    status: {
      type: String,
      enum: ['CONFIRMED', 'IN_TRANSIT', 'STORED', 'COMPLETED', 'CANCELLED'],
      default: 'CONFIRMED',
    },
    paymentStatus: {
      type: String,
      enum: ['PENDING', 'PAID', 'PAY_ON_DELIVERY'],
      default: 'PAY_ON_DELIVERY',
    },
    trackingOtp: {
      type: String,
      default: () => Math.floor(1000 + Math.random() * 9000).toString(),
    },
    notes: {
      type: String,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('LogisticsBooking', logisticsBookingSchema);
