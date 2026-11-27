const mongoose = require('mongoose');

const bidSchema = new mongoose.Schema(
  {
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true,
      index: true,
    },
    traderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    bidAmount: {
      type: Number,
      required: [true, 'Bid amount per unit is required'],
      min: [0, 'Bid amount cannot be negative'],
      index: true,
    },
    totalBidAmount: {
      type: Number,
      required: true,
    },
    status: {
      type: String,
      enum: ['ACTIVE', 'WINNING', 'OUTBID', 'CLOSED', 'ACCEPTED', 'REJECTED', 'CANCELLED'],
      default: 'WINNING',
      index: true,
    },
    placedAt: {
      type: Date,
      default: Date.now,
      index: true,
    },
    ipAddress: {
      type: String,
      default: '127.0.0.1',
    },
    remarks: {
      type: String,
      default: '',
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

bidSchema.index({ productId: 1, bidAmount: -1 });
bidSchema.index({ traderId: 1, status: 1 });

module.exports = mongoose.model('Bid', bidSchema);
