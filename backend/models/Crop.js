const mongoose = require('mongoose');

const scheduleItemSchema = new mongoose.Schema({
  day: { type: Number, required: true },
  week: { type: Number },
  activity: { type: String, required: true },
  description: { type: String, default: '' },
  completed: { type: Boolean, default: false },
  completedDate: { type: Date, default: null },
  notes: { type: String, default: '' },
});

const cropSchema = new mongoose.Schema(
  {
    cropName: {
      type: String,
      required: [true, 'Crop name is required'],
      trim: true,
    },
    variety: {
      type: String,
      trim: true,
      default: '',
    },
    plantingDate: {
      type: Date,
      required: [true, 'Planting date is required'],
    },
    harvestDate: {
      type: Date,
    },
    durationDays: {
      type: Number,
      default: 90,
    },
    landId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Land',
      default: null,
    },
    schedule: [scheduleItemSchema],
    expectedYield: {
      type: Number,
      default: 0,
    },
    yieldUnit: {
      type: String,
      default: 'kg',
    },
    expectedRevenue: {
      type: Number,
      default: 0,
    },
    status: {
      type: String,
      enum: ['planned', 'growing', 'harvested', 'failed'],
      default: 'planned',
    },
    notes: {
      type: String,
      default: '',
    },
    dailyPhotos: [
      {
        date: { type: Date, default: Date.now },
        imageData: { type: String }, // Base64 image data
        analysis: {
          virusDetected: { type: Boolean, default: false },
          diseaseName: { type: String },
          confidence: { type: Number },
          suggestion: { type: String },
        },
      },
    ],

  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Crop', cropSchema);
