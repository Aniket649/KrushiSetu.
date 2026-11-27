const mongoose = require('mongoose');

const complaintSchema = new mongoose.Schema(
  {
    ticketNumber: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    orderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Order',
      default: null,
    },
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      default: null,
    },
    category: {
      type: String,
      enum: [
        'Payment Issue',
        'Product Quality',
        'Wrong Product',
        'Quantity Issue',
        'Delivery Issue',
        'Trader Issue',
        'Farmer Issue',
        'Account Issue',
        'Bidding Issue',
        'Other',
      ],
      required: true,
    },
    subject: {
      type: String,
      required: [true, 'Subject is required'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
    },
    attachments: {
      type: [String],
      default: [],
    },
    status: {
      type: String,
      enum: ['OPEN', 'UNDER_REVIEW', 'INVESTIGATION', 'RESOLVED', 'CLOSED'],
      default: 'OPEN',
      index: true,
    },
    adminNotes: {
      type: String,
      default: '',
    },
    resolutionSummary: {
      type: String,
      default: '',
    },
    resolvedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    resolvedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Complaint', complaintSchema);
