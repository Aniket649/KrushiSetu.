const mongoose = require('mongoose');

const coordinateSchema = new mongoose.Schema(
  {
    latitude: { type: Number, required: true, min: -90, max: 90 },
    longitude: { type: Number, required: true, min: -180, max: 180 },
  },
  { _id: false }
);

const farmSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    farmName: { type: String, required: true, trim: true, minlength: 2, maxlength: 120 },
    location: { type: coordinateSchema, required: true },
    boundary: {
      type: [coordinateSchema],
      required: true,
      validate: { validator: (points) => points.length >= 3, message: 'A farm boundary needs at least 3 points' },
    },
    areaSqMeters: { type: Number, required: true, min: 0 },
    areaAcres: { type: Number, required: true, min: 0 },
    areaHectares: { type: Number, required: true, min: 0 },
    areaGuntha: { type: Number, required: true, min: 0 },
    areaUnit: { type: String, enum: ['acres', 'hectares', 'guntha', 'square_meters'], default: 'acres' },
    soilType: { type: String, trim: true, maxlength: 80, default: '' },
    currentCrop: { type: String, trim: true, maxlength: 80, default: '' },
    previousCrop: { type: String, trim: true, maxlength: 80, default: '' },
    irrigationType: { type: String, trim: true, maxlength: 80, default: '' },
    photoUrl: { type: String, trim: true, maxlength: 500, default: '' },
  },
  { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } }
);

farmSchema.index({ userId: 1, createdAt: -1 });

module.exports = mongoose.model('Farm', farmSchema);