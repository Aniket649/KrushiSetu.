const mongoose = require('mongoose');

const coldStorageSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    operatorName: {
      type: String,
      required: true,
      trim: true,
    },
    contactPhone: {
      type: String,
      required: true,
      trim: true,
    },
    location: {
      address: { type: String, required: true },
      village: { type: String },
      taluka: { type: String },
      district: { type: String, required: true },
      state: { type: String, required: true },
      pincode: { type: String, required: true },
      coordinates: {
        lat: { type: Number },
        lng: { type: Number },
      },
    },
    totalCapacityMT: {
      type: Number,
      required: true,
      min: 10,
    },
    availableCapacityMT: {
      type: Number,
      required: true,
      min: 0,
    },
    dailyRatePerQuintal: {
      type: Number,
      required: true,
    },
    temperatureRange: {
      minTempCelsius: { type: Number, default: 0 },
      maxTempCelsius: { type: Number, default: 15 },
    },
    humidityControl: {
      type: Boolean,
      default: true,
    },
    powerBackup: {
      type: Boolean,
      default: true,
    },
    solarPowered: {
      type: Boolean,
      default: false,
    },
    suitableCrops: [
      {
        type: String,
      },
    ],
    rating: {
      type: Number,
      default: 4.8,
    },
    verifiedByGovt: {
      type: Boolean,
      default: true,
    },
    image: {
      type: String,
      default: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=600&auto=format&fit=crop&q=80',
    },
    features: [
      {
        type: String,
      },
    ],
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('ColdStorage', coldStorageSchema);
