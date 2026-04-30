const express = require('express');
const router = express.Router();
const {
  getAllExpenses,
  getSummary,
  createExpense,
  updateExpense,
  deleteExpense,
} = require('../controllers/expenseController');

router.get('/', getAllExpenses);
router.get('/summary', getSummary);
router.post('/', createExpense);
router.put('/:id', updateExpense);
router.delete('/:id', deleteExpense);

module.exports = router;
