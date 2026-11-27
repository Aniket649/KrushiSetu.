const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
  {
    farmerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Product title is required'],
      trim: true,
      index: true,
    },
    category: {
      type: String,
      required: [true, 'Product category is required'],
      enum: [
        'Fruits',
        'Vegetables',
        'Grains',
        'Pulses',
        'Livestock',
        'Agricultural Products',
        'Equipment',
        'Fertilizers',
        'Seeds',
        'Spices',
      ],
      index: true,
    },
    variety: {
      type: String,
      trim: true,
      default: '',
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
    },
    images: {
      type: [String],
      default: [],
    },
    quantity: {
      type: Number,
      required: [true, 'Quantity is required'],
      min: [1, 'Quantity must be at least 1'],
    },
    availableQuantity: {
      type: Number,
      required: true,
    },
    unit: {
      type: String,
      required: [true, 'Unit of measurement is required'],
      enum: ['KG', 'QUINTAL', 'TON', 'CRATE', 'PIECES', 'BAG', 'LITRE'],
      default: 'KG',
    },
    expectedPrice: {
      type: Number,
      required: [true, 'Expected price per unit is required'],
      min: [0, 'Price cannot be negative'],
    },
    minBidPrice: {
      type: Number,
      required: [true, 'Minimum bid price per unit is required'],
      min: [0, 'Minimum bid price cannot be negative'],
      index: true,
    },
    currentHighestBid: {
      type: Number,
      default: 0,
      index: true,
    },
    highestBidderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    bidsCount: {
      type: Number,
      default: 0,
    },
    qualityGrade: {
      type: String,
      enum: ['A+', 'A', 'B', 'C', 'Premium', 'Standard'],
      default: 'A',
    },
    organicCertified: {
      type: Boolean,
      default: false,
    },
    harvestDate: {
      type: Date,
      required: [true, 'Harvest date is required'],
    },
    location: {
      village: { type: String, default: '' },
      taluka: { type: String, default: '' },
      district: { type: String, required: true, index: true },
      state: { type: String, required: true, index: true },
      pincode: { type: String, default: '' },
    },
    sellingMethod: {
      type: String,
      enum: ['AUCTION', 'DIRECT_SALE'],
      default: 'AUCTION',
    },
    bidStartDate: {
      type: Date,
      default: Date.now,
    },
    bidEndDate: {
      type: Date,
      required: [true, 'Bidding end date/time is required'],
      index: true,
    },
    deliveryPreference: {
      type: String,
      enum: ['PICKUP_BY_BUYER', 'FARMER_DELIVERY', 'PLATFORM_LOGISTICS'],
      default: 'PLATFORM_LOGISTICS',
    },
    status: {
      type: String,
      enum: [
        'DRAFT',
        'SUBMITTED',
        'PENDING',
        'ADMIN_REVIEW',
        'APPROVED',
        'LIVE',
        'BIDDING',
        'SOLD',
        'COMPLETED',
        'REJECTED',
      ],
      default: 'PENDING',
      index: true,
    },
    rejectionReason: {
      type: String,
      default: '',
    },
    viewsCount: {
      type: Number,
      default: 0,
    },
    featured: {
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

// Virtual to check if auction is currently open
productSchema.virtual('isAuctionActive').get(function () {
  const now = new Date();
  return (
    (this.status === 'APPROVED' || this.status === 'LIVE' || this.status === 'BIDDING') &&
    now >= new Date(this.bidStartDate) &&
    now <= new Date(this.bidEndDate)
  );
});

// Composite index for marketplace query performance
productSchema.index({ status: 1, category: 1, 'location.district': 1, currentHighestBid: 1 });

module.exports = mongoose.model('Product', productSchema);
