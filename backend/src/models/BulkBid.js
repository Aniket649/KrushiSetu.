const mongoose = require('mongoose');

const bulkBidSchema = new mongoose.Schema({
  buyerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  aggregationId: { type: mongoose.Schema.Types.ObjectId, ref: 'ProduceAggregation', required: true, index: true },
  pricePerUnit: { type: Number, required: true, min: 0 },
  totalOffer: { type: Number, required: true, min: 0 },
  message: { type: String, trim: true, maxlength: 1000, default: '' },
  status: { type: String, enum: ['PENDING', 'ACCEPTED', 'REJECTED', 'CANCELLED', 'COUNTER_OFFER'], default: 'PENDING', index: true },
}, { timestamps: true });

bulkBidSchema.index({ aggregationId: 1, createdAt: -1 });

module.exports = mongoose.model('BulkBid', bulkBidSchema);