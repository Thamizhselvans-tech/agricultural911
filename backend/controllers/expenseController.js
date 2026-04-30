const Expense = require('../models/Expense');

// GET /api/expenses
exports.getAllExpenses = async (req, res) => {
  try {
    const { landId, cropId, startDate, endDate } = req.query;
    const filter = {};
    if (landId) filter.landId = landId;
    if (cropId) filter.cropId = cropId;
    if (startDate || endDate) {
      filter.date = {};
      if (startDate) filter.date.$gte = new Date(startDate);
      if (endDate) filter.date.$lte = new Date(endDate);
    }
    const expenses = await Expense.find(filter).sort({ date: -1 });
    res.json({ success: true, count: expenses.length, data: expenses });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/expenses/summary
exports.getSummary = async (req, res) => {
  try {
    const { landId, cropId } = req.query;
    const filter = {};
    if (landId) filter.landId = landId;
    if (cropId) filter.cropId = cropId;

    const expenses = await Expense.find(filter);
    const totalExpense = expenses.filter((e) => !e.isIncome).reduce((sum, e) => sum + e.amount, 0);
    const totalIncome = expenses.filter((e) => e.isIncome).reduce((sum, e) => sum + e.amount + e.revenue, 0);
    const profit = totalIncome - totalExpense;

    const categoryBreakdown = {};
    expenses.forEach((e) => {
      if (!e.isIncome) {
        categoryBreakdown[e.category] = (categoryBreakdown[e.category] || 0) + e.amount;
      }
    });

    res.json({
      success: true,
      data: {
        totalExpense,
        totalIncome,
        profit,
        profitMargin: totalIncome > 0 ? ((profit / totalIncome) * 100).toFixed(2) : 0,
        categoryBreakdown,
        transactionCount: expenses.length,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// POST /api/expenses
exports.createExpense = async (req, res) => {
  try {
    const expense = await Expense.create(req.body);
    res.status(201).json({ success: true, data: expense });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map((e) => e.message);
      return res.status(400).json({ success: false, message: messages.join(', ') });
    }
    res.status(500).json({ success: false, message: error.message });
  }
};

// PUT /api/expenses/:id
exports.updateExpense = async (req, res) => {
  try {
    const expense = await Expense.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!expense) return res.status(404).json({ success: false, message: 'Expense not found' });
    res.json({ success: true, data: expense });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// DELETE /api/expenses/:id
exports.deleteExpense = async (req, res) => {
  try {
    const expense = await Expense.findByIdAndDelete(req.params.id);
    if (!expense) return res.status(404).json({ success: false, message: 'Expense not found' });
    res.json({ success: true, message: 'Expense deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
