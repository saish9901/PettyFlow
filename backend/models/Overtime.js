const mongoose = require('mongoose');

const overtimeSchema = new mongoose.Schema(
  {
    employeeId: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee', required: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    month: { type: String, required: true }, // Format: "YYYY-MM"
    hours: { type: Number, required: true, min: 0 },
    ratePerHour: { type: Number, default: null }, // null = auto-calculate from salary
    note: { type: String, trim: true },
  },
  { timestamps: true }
);

// One overtime record per employee per month
overtimeSchema.index({ employeeId: 1, month: 1 }, { unique: true });

module.exports = mongoose.model('Overtime', overtimeSchema);
