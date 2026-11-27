const mongoose = require('mongoose');

const soilCardSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    farmerName: {
      type: String,
      required: true,
    },
    farmLocation: {
      district: { type: String, required: true },
      state: { type: String, required: true },
      village: { type: String },
    },
    soilType: {
      type: String,
      enum: ['Black Cotton Soil', 'Alluvial Soil', 'Red Soil', 'Laterite Soil', 'Sandy Loam', 'Clay Loam'],
      required: true,
    },
    targetCrop: {
      type: String,
      required: true,
    },
    farmAreaAcres: {
      type: Number,
      required: true,
      default: 1,
    },
    parameters: {
      ph: { type: Number, required: true },
      electricalConductivity: { type: Number, default: 0.45 },
      organicCarbonPercent: { type: Number, required: true },
      nitrogenKgPerHa: { type: Number, required: true },
      phosphorusKgPerHa: { type: Number, required: true },
      potassiumKgPerHa: { type: Number, required: true },
      zincPpm: { type: Number, default: 0.8 },
      boronPpm: { type: Number, default: 0.5 },
      ironPpm: { type: Number, default: 4.2 },
    },
    healthRating: {
      type: String,
      enum: ['EXCELLENT', 'GOOD', 'MODERATE', 'POOR', 'DEGRADED'],
      default: 'GOOD',
    },
    fertilizerRecommendations: [
      {
        fertilizerName: { type: String, required: true },
        dosagePerAcreKg: { type: Number, required: true },
        timing: { type: String, required: true }, // e.g., 'Basal Dose at Sowing', 'Top Dressing at 30 Days'
        estimatedCostINR: { type: Number, required: true },
      },
    ],
    organicAmendments: [{ type: String }],
    cropRotationAdvice: [{ type: String }],
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('SoilCard', soilCardSchema);
