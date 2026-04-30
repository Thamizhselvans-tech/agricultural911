const Land = require('../models/Land');

// GET /api/land/:surveyNumber
exports.getLandBySurvey = async (req, res) => {
  try {
    const survey = req.params.surveyNumber;
    // Some users accidentally save strings with literal quotes in MongoDB Atlas UI, e.g., "\"105E\""
    const land = await Land.findOne({ 
      $or: [
        { surveyNumber: survey },
        { surveyNumber: `"${survey}"` }
      ]
    }).sort({ _id: -1 });
    if (!land) {
      return res.status(404).json({ success: false, message: 'Land record not found for this survey number' });
    }
    res.json({ success: true, data: land });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/land
exports.getAllLands = async (req, res) => {
  try {
    const lands = await Land.find().sort({ createdAt: -1 });
    res.json({ success: true, count: lands.length, data: lands });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// POST /api/land
exports.createLand = async (req, res) => {
  try {
    const existing = await Land.findOne({ surveyNumber: req.body.surveyNumber });
    if (existing) {
      return res.status(400).json({ success: false, message: 'A record with this survey number already exists' });
    }
    const land = await Land.create(req.body);
    res.status(201).json({ success: true, data: land });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map((e) => e.message);
      return res.status(400).json({ success: false, message: messages.join(', ') });
    }
    res.status(500).json({ success: false, message: error.message });
  }
};

// PUT /api/land/:id
exports.updateLand = async (req, res) => {
  try {
    const land = await Land.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!land) return res.status(404).json({ success: false, message: 'Land not found' });
    res.json({ success: true, data: land });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// DELETE /api/land/:id
exports.deleteLand = async (req, res) => {
  try {
    const land = await Land.findByIdAndDelete(req.params.id);
    if (!land) return res.status(404).json({ success: false, message: 'Land not found' });
    res.json({ success: true, message: 'Land record deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
