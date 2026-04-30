const mongoose = require('mongoose');

const landSchema = new mongoose.Schema(
  {
    surveyNumber: {
      type: String,
      required: [true, 'Survey number is required'],
      unique: true,
      trim: true,
    },
    ownerName: {
      type: String,
      required: [true, 'Owner name is required'],
      trim: true,
    },
    lat: {
      type: Number,
      required: [true, 'Latitude (lat) is required'],
    },
    lng: {
      type: Number,
      required: [true, 'Longitude (lng) is required'],
    },
    area: {
      type: Number,
      default: 0,
    },
    areaUnit: {
      type: String,
      enum: ['acres', 'hectares', 'bigha'],
      default: 'acres',
    },
    village: {
      type: String,
      trim: true,
      default: '',
    },
    district: {
      type: String,
      trim: true,
      default: '',
    },
    state: {
      type: String,
      trim: true,
      default: '',
    },
    soilType: {
      type: String,
      trim: true,
      default: '',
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

module.exports = mongoose.model('Land', landSchema);
