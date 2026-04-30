const Crop = require('../models/Crop');
const { generateCropSchedule, getSupportedCrops } = require('../utils/cropScheduler');

// GET /api/crops
exports.getAllCrops = async (req, res) => {
  try {
    const crops = await Crop.find().sort({ createdAt: -1 });
    res.json({ success: true, count: crops.length, data: crops });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/crops/supported
exports.getSupportedCrops = async (req, res) => {
  res.json({ success: true, data: getSupportedCrops() });
};

// GET /api/crops/:id
exports.getCropById = async (req, res) => {
  try {
    const crop = await Crop.findById(req.params.id);
    if (!crop) return res.status(404).json({ success: false, message: 'Crop plan not found' });
    res.json({ success: true, data: crop });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// POST /api/crops
exports.createCrop = async (req, res) => {
  try {
    const { cropName, plantingDate, variety, landId, expectedYield, yieldUnit, expectedRevenue, notes } = req.body;

    // Generate schedule
    const schedule = generateCropSchedule(cropName, plantingDate || new Date());

    // Calculate harvest date from schedule
    const maxDay = schedule.reduce((max, item) => Math.max(max, item.day), 0);
    const harvestDate = new Date(plantingDate || Date.now());
    harvestDate.setDate(harvestDate.getDate() + maxDay - 1);

    const crop = await Crop.create({
      cropName,
      variety: variety || '',
      plantingDate: plantingDate ? new Date(plantingDate) : new Date(),
      harvestDate,
      durationDays: maxDay,
      landId: landId || null,
      schedule,
      expectedYield: expectedYield || 0,
      yieldUnit: yieldUnit || 'kg',
      expectedRevenue: expectedRevenue || 0,
      notes: notes || '',
    });

    res.status(201).json({ success: true, data: crop });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map((e) => e.message);
      return res.status(400).json({ success: false, message: messages.join(', ') });
    }
    res.status(500).json({ success: false, message: error.message });
  }
};

// PUT /api/crops/:id
exports.updateCrop = async (req, res) => {
  try {
    const crop = await Crop.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!crop) return res.status(404).json({ success: false, message: 'Crop not found' });
    res.json({ success: true, data: crop });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// PATCH /api/crops/:id/schedule/:scheduleId
exports.updateScheduleItem = async (req, res) => {
  try {
    const crop = await Crop.findById(req.params.id);
    if (!crop) return res.status(404).json({ success: false, message: 'Crop not found' });

    const scheduleItem = crop.schedule.id(req.params.scheduleId);
    if (!scheduleItem) return res.status(404).json({ success: false, message: 'Schedule item not found' });

    Object.assign(scheduleItem, req.body);
    await crop.save();
    res.json({ success: true, data: crop });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// DELETE /api/crops/:id
exports.deleteCrop = async (req, res) => {
  try {
    const crop = await Crop.findByIdAndDelete(req.params.id);
    if (!crop) return res.status(404).json({ success: false, message: 'Crop not found' });
    res.json({ success: true, message: 'Crop plan deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
