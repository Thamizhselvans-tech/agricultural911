const mongoose = require('mongoose');

const expenseSchema = new mongoose.Schema(
  {
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: [
        'seeds',
        'fertilizer',
        'pesticide',
        'irrigation',
        'machinery',
        'labor',
        'transport',
        'storage',
        'other',
      ],
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
    amount: {
      type: Number,
      required: [true, 'Amount is required'],
      min: 0,
    },
    date: {
      type: Date,
      default: Date.now,
    },
    landId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Land',
      default: null,
    },
    cropId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Crop',
      default: null,
    },
    paymentMode: {
      type: String,
      enum: ['cash', 'upi', 'bank', 'credit'],
      default: 'cash',
    },
    revenue: {
      type: Number,
      default: 0,
    },
    isIncome: {
      type: Boolean,
      default: false,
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

module.exports = mongoose.model('Expense', expenseSchema);
