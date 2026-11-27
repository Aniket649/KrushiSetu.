const mongoose = require('mongoose');

const diseaseReportSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    cropName: {
      type: String,
      required: true,
      trim: true,
    },
    imageUrl: {
      type: String,
    },
    diagnosis: {
      diseaseName: { type: String, required: true },
      scientificName: { type: String },
      pathogenType: {
        type: String,
        enum: ['FUNGAL', 'BACTERIAL', 'VIRAL', 'PEST', 'DEFICIENCY', 'HEALTHY'],
        default: 'FUNGAL',
      },
      confidenceScore: { type: Number, required: true }, // e.g. 96.4
      severityLevel: {
        type: String,
        enum: ['NONE', 'MILD', 'MODERATE', 'SEVERE', 'CRITICAL'],
        default: 'MODERATE',
      },
      symptoms: [{ type: String }],
      causes: [{ type: String }],
      organicRemedies: [{ type: String }],
      chemicalTreatments: [
        {
          chemicalName: { type: String },
          dosage: { type: String },
          instructions: { type: String },
        },
      ],
      preventiveMeasures: [{ type: String }],
      estimatedRecoveryDays: { type: Number, default: 10 },
    },
    feedbackRating: {
      type: Number,
      min: 1,
      max: 5,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('DiseaseReport', diseaseReportSchema);
