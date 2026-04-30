const Worker = require('../models/Worker');

// GET /api/workers
exports.getAllWorkers = async (req, res) => {
  try {
    const workers = await Worker.find({ isActive: true }).sort({ createdAt: -1 });
    res.json({ success: true, count: workers.length, data: workers });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/workers/:id
exports.getWorkerById = async (req, res) => {
  try {
    const worker = await Worker.findById(req.params.id);
    if (!worker) return res.status(404).json({ success: false, message: 'Worker not found' });
    res.json({ success: true, data: worker });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// POST /api/workers
exports.createWorker = async (req, res) => {
  try {
    console.log('[DEBUG] Attempting to save new worker:', req.body);
    const worker = await Worker.create(req.body);
    console.log('[DEBUG] Successfully saved worker to MongoDB:', worker._id);
    res.status(201).json({ success: true, data: worker });
  } catch (error) {
    console.error('[DEBUG ERROR] Failed to save worker:', error.message);
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map((e) => e.message);
      return res.status(400).json({ success: false, message: messages.join(', ') });
    }
    res.status(500).json({ success: false, message: error.message });
  }
};

// PUT /api/workers/:id
exports.updateWorker = async (req, res) => {
  try {
    const worker = await Worker.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!worker) return res.status(404).json({ success: false, message: 'Worker not found' });
    res.json({ success: true, data: worker });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// POST /api/workers/:id/attendance
exports.markAttendance = async (req, res) => {
  try {
    const worker = await Worker.findById(req.params.id);
    if (!worker) return res.status(404).json({ success: false, message: 'Worker not found' });

    const { date, present, hoursWorked, amountPaid, notes } = req.body;

    // Check if attendance for this date already exists
    const existingIndex = worker.attendance.findIndex(
      (a) => new Date(a.date).toDateString() === new Date(date || Date.now()).toDateString()
    );

    if (existingIndex !== -1) {
      // Update existing attendance
      worker.attendance[existingIndex] = {
        ...worker.attendance[existingIndex].toObject(),
        present: present !== undefined ? present : true,
        hoursWorked: hoursWorked || 8,
        amountPaid: amountPaid || worker.dailySalary,
        notes: notes || '',
      };
    } else {
      // Add new attendance
      worker.attendance.push({
        date: date ? new Date(date) : new Date(),
        present: present !== undefined ? present : true,
        hoursWorked: hoursWorked || 8,
        amountPaid: amountPaid || worker.dailySalary,
        notes: notes || '',
      });
    }

    await worker.save();
    res.json({ success: true, data: worker });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// DELETE /api/workers/:id
exports.deleteWorker = async (req, res) => {
  try {
    const worker = await Worker.findByIdAndUpdate(req.params.id, { isActive: false }, { new: true });
    if (!worker) return res.status(404).json({ success: false, message: 'Worker not found' });
    res.json({ success: true, message: 'Worker removed successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/workers/summary
exports.getWorkerSummary = async (req, res) => {
  try {
    const workers = await Worker.find({ isActive: true });
    const totalWorkers = workers.length;
    const totalSalaryPaid = workers.reduce((sum, w) => sum + (w.totalEarned || 0), 0);
    const todayAttendance = workers.filter((w) =>
      w.attendance.some(
        (a) => new Date(a.date).toDateString() === new Date().toDateString() && a.present
      )
    ).length;
    res.json({
      success: true,
      data: { totalWorkers, totalSalaryPaid, todayAttendance, absentToday: totalWorkers - todayAttendance },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
