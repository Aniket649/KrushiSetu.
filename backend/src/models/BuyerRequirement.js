const mongoose = require('mongoose');

const buyerRequirementSchema = new mongoose.Schema(
  {
    buyerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    crop: { type: String, required: true, trim: true, minlength: 2, maxlength: 100, index: true },
    variety: { type: String, trim: true, maxlength: 100, default: '' },
    quantityRequired: { type: Number, required: true, min: 0.001 },
    unit: { type: String, enum: ['KG', 'QUINTAL', 'TON', 'CRATE', 'BAG', 'PIECES'], default: 'KG' },
    grade: { type: String, trim: true, maxlength: 40, default: 'A' },
    requiredBy: { type: Date, required: true, index: true },
    maximumPrice: { type: Number, min: 0, default: null },
    location: {
      village: { type: String, trim: true, maxlength: 100, default: '' },
      taluka: { type: String, trim: true, maxlength: 100, default: '' },
      district: { type: String, trim: true, maxlength: 100, required: true, index: true },
      state: { type: String, trim: true, maxlength: 100, required: true, index: true },
      coordinates: {
        latitude: { type: Number, min: -90, max: 90, default: null },
        longitude: { type: Number, min: -180, max: 180, default: null },
      },
    },
    deliveryPreference: { type: String, enum: ['BUYER_PICKUP', 'FARM_DELIVERY', 'PLATFORM_LOGISTICS'], default: 'PLATFORM_LOGISTICS' },
    notes: { type: String, trim: true, maxlength: 2000, default: '' },
    status: { type: String, enum: ['DRAFT', 'OPEN', 'PARTIALLY_FILLED', 'FULFILLED', 'CANCELLED'], default: 'OPEN', index: true },
  },
  { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } }
);

buyerRequirementSchema.index({ status: 1, crop: 1, variety: 1, grade: 1, requiredBy: 1, 'location.district': 1 });

module.exports = mongoose.model('BuyerRequirement', buyerRequirementSchema);