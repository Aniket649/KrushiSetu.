const mongoose = require('mongoose');

const farmerProfileSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
      index: true,
    },
    address: {
      type: String,
      default: '',
    },
    village: {
      type: String,
      required: [true, 'Village name is required'],
      trim: true,
      index: true,
    },
    taluka: {
      type: String,
      required: [true, 'Taluka is required'],
      trim: true,
      index: true,
    },
    district: {
      type: String,
      required: [true, 'District is required'],
      trim: true,
      index: true,
    },
    state: {
      type: String,
      required: [true, 'State is required'],
      trim: true,
      index: true,
    },
    pincode: {
      type: String,
      trim: true,
    },
    landAreaAcres: {
      type: Number,
      default: 2,
    },
    primaryCrops: [
      {
        type: String,
        trim: true,
      },
    ],
    cropVarieties: [
      {
        type: String,
        trim: true,
      },
    ],
    farmingExperienceYears: {
      type: Number,
      default: 5,
    },
    irrigationType: {
      type: String,
      enum: ['Drip', 'Sprinkler', 'Canal', 'Borewell', 'Rainfed', 'Other'],
      default: 'Drip',
    },
    farmingType: {
      type: String,
      enum: ['Organic', 'Conventional', 'Natural / Zero Budget', 'Mixed'],
      default: 'Organic',
    },
    fpoMembership: {
      isMember: { type: Boolean, default: false },
      fpoName: { type: String, default: '' },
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
    bankDetails: {
      accountHolderName: { type: String, default: '' },
      accountNumber: { type: String, default: '' },
      ifscCode: { type: String, default: '' },
      bankName: { type: String, default: '' },
      upiId: { type: String, default: '' },
    },
    aadhaarNumber: {
      type: String,
      default: '',
    },
    isAadhaarVerified: {
      type: Boolean,
      default: true,
    },
    totalSalesAmount: {
      type: Number,
      default: 0,
    },
    completedOrdersCount: {
      type: Number,
      default: 0,
    },
    ratingAverage: {
      type: Number,
      default: 4.8,
      min: 0,
      max: 5,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('FarmerProfile', farmerProfileSchema);
