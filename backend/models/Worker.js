const mongoose = require('mongoose');

const attendanceSchema = new mongoose.Schema({
  date: { type: Date, default: Date.now },
  present: { type: Boolean, default: true },
  hoursWorked: { type: Number, default: 8 },
  amountPaid: { type: Number, default: 0 },
  notes: { type: String, default: '' },
});

const workerSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Worker name is required'],
      trim: true,
    },
    phone: {
      type: String,
      required: [true, 'Phone number is required'],
      trim: true,
    },
    dailySalary: {
      type: Number,
      required: [true, 'Daily salary is required'],
      min: 0,
    },
    role: {
      type: String,
      trim: true,
      default: 'Field Worker',
    },
    landId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Land',
      default: null,
    },
    attendance: [attendanceSchema],
    isActive: {
      type: Boolean,
      default: true,
    },
    totalEarned: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

// Calculate total earned before saving
workerSchema.pre('save', function (next) {
  this.totalEarned = this.attendance.reduce((sum, a) => {
    return sum + (a.present ? a.amountPaid || this.dailySalary : 0);
  }, 0);
  next();
});

module.exports = mongoose.model('Worker', workerSchema);
