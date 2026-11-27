const mongoose = require('mongoose');

const produceMatchSchema = new mongoose.Schema({
  produceListingId: { type: mongoose.Schema.Types.ObjectId, ref: 'ProduceListing', required: true, index: true },
  buyerRequirementId: { type: mongoose.Schema.Types.ObjectId, ref: 'BuyerRequirement', required: true, index: true },
  matchScore: { type: Number, required: true, min: 0, max: 100 },
  matchReasons: { type: [String], default: [] },
  matchedQuantity: { type: Number, required: true, min: 0 },
  distance: { type: Number, default: null },
  status: { type: String, enum: ['POTENTIAL', 'VIEWED', 'DISMISSED', 'APPROVED'], default: 'POTENTIAL' },
}, { timestamps: true });

produceMatchSchema.index({ produceListingId: 1, buyerRequirementId: 1 }, { unique: true });

module.exports = mongoose.model('ProduceMatch', produceMatchSchema);