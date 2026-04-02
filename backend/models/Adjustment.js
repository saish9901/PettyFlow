const mongoose = require('mongoose');

const adjustmentSchema = new mongoose.Schema(
  {
    employeeId: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee', required: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    month: { type: String, required: true }, // Format: "YYYY-MM"
    type: { type: String, enum: ['bonus', 'deduction'], required: true },
    label: { type: String, required: true, trim: true }, // e.g. "Festival Bonus", "Late Fine"
    amount: { type: Number, required: true, min: 0 },
    note: { type: String, trim: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Adjustment', adjustmentSchema);
