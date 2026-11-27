const mongoose = require('mongoose');

const produceListingSchema = new mongoose.Schema(
  {
    farmerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    farmId: { type: mongoose.Schema.Types.ObjectId, ref: 'Farm', default: null, index: true },
    crop: { type: String, required: true, trim: true, minlength: 2, maxlength: 100, index: true },
    variety: { type: String, trim: true, maxlength: 100, default: '' },
    quantity: { type: Number, required: true, min: 0.001 },
    unit: { type: String, enum: ['KG', 'QUINTAL', 'TON', 'CRATE', 'BAG', 'PIECES'], default: 'KG' },
    grade: { type: String, trim: true, maxlength: 40, default: 'A' },
    expectedPrice: { type: Number, min: 0, default: null },
    minimumPrice: { type: Number, min: 0, default: null },
    harvestDate: { type: Date, default: null },
    availableFrom: { type: Date, required: true, index: true },
    location: {
      village: { type: String, trim: true, maxlength: 100, default: '' },
      taluka: { type: String, trim: true, maxlength: 100, default: '' },
      district: { type: String, trim: true, maxlength: 100, required: true, index: true },
      state: { type: String, trim: true, maxlength: 100, required: true, index: true },
      // Coordinates are intentionally optional and never returned in public summaries.
      coordinates: {
        latitude: { type: Number, min: -90, max: 90, default: null },
        longitude: { type: Number, min: -180, max: 180, default: null },
      },
    },
    photos: { type: [String], default: [] },
    description: { type: String, trim: true, maxlength: 2000, default: '' },
    status: { type: String, enum: ['DRAFT', 'PENDING_REVIEW', 'AVAILABLE', 'COMMITTED', 'SOLD', 'CANCELLED', 'REJECTED'], default: 'PENDING_REVIEW', index: true },
  },
  { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } }
);

produceListingSchema.index({ status: 1, crop: 1, variety: 1, grade: 1, availableFrom: 1, 'location.district': 1 });

module.exports = mongoose.model('ProduceListing', produceListingSchema);