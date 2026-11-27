const mongoose = require('mongoose');

const contributionSchema = new mongoose.Schema({
  listingId: { type: mongoose.Schema.Types.ObjectId, ref: 'ProduceListing', required: true },
  farmerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  quantity: { type: Number, required: true, min: 0.001 },
}, { _id: false });

const produceAggregationSchema = new mongoose.Schema({
  crop: { type: String, required: true, trim: true, index: true },
  variety: { type: String, trim: true, default: '' },
  grade: { type: String, trim: true, default: 'A' },
  totalQuantity: { type: Number, required: true, min: 0.001 },
  unit: { type: String, required: true },
  farmerContributions: { type: [contributionSchema], required: true },
  availabilityDate: { type: Date, required: true, index: true },
  location: { district: { type: String, required: true }, state: { type: String, required: true } },
  status: { type: String, enum: ['OPEN', 'BID_RECEIVED', 'COMMITTED', 'CLOSED'], default: 'OPEN', index: true },
}, { timestamps: true });

produceAggregationSchema.index({ status: 1, crop: 1, variety: 1, grade: 1, unit: 1 });

module.exports = mongoose.model('ProduceAggregation', produceAggregationSchema);