const mongoose = require('mongoose');

const traderProfileSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
      index: true,
    },
    businessName: {
      type: String,
      required: [true, 'Business name is required'],
      trim: true,
    },
    businessType: {
      type: String,
      enum: ['Wholesaler', 'Retailer', 'Exporter', 'Commission Agent', 'Food Processor', 'Direct Buyer'],
      default: 'Wholesaler',
    },
    businessAddress: {
      type: String,
      required: [true, 'Business address is required'],
    },
    city: {
      type: String,
      required: true,
      trim: true,
    },
    district: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    state: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    pincode: {
      type: String,
      trim: true,
    },
    gstNumber: {
      type: String,
      trim: true,
      default: '',
    },
    panNumber: {
      type: String,
      trim: true,
      default: '',
    },
    mandiLicenseNumber: {
      type: String,
      trim: true,
      default: '',
    },
    ownerName: {
      type: String,
      trim: true,
      default: '',
    },
    buyerCategory: {
      type: String,
      enum: ['B2B_WHOLESALE', 'FOOD_PROCESSING', 'EXPORT_HOUSE', 'RETAIL_CHAIN', 'AGRI_ENTERPRISE', 'COMMISSION_AGENT'],
      default: 'B2B_WHOLESALE',
    },
    buyingCategories: [
      {
        type: String,
        trim: true,
      },
    ],
    preferredCrops: [
      {
        type: String,
        trim: true,
      },
    ],
    requiredQuantityMonthly: {
      type: Number,
      default: 1000,
    },
    preferredQualityGrade: {
      type: String,
      enum: ['A+', 'A', 'B', 'Any'],
      default: 'A',
    },
    serviceRadiusKm: {
      type: Number,
      default: 250,
    },
    verificationStatus: {
      type: String,
      enum: ['PENDING', 'VERIFIED', 'REJECTED'],
      default: 'VERIFIED',
    },
    verificationRemarks: {
      type: String,
      default: '',
    },
    totalPurchasesAmount: {
      type: Number,
      default: 0,
    },
    totalBidsPlaced: {
      type: Number,
      default: 0,
    },
    bidsWonCount: {
      type: Number,
      default: 0,
    },
    paymentReliabilityScore: {
      type: Number,
      default: 95, // 0 - 100 percentage
      min: 0,
      max: 100,
    },
    ratingAverage: {
      type: Number,
      default: 4.7,
      min: 0,
      max: 5,
    },
    ratingsCount: {
      type: Number,
      default: 10,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('TraderProfile', traderProfileSchema);
