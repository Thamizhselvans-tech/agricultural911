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
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Crop', cropSchema);
