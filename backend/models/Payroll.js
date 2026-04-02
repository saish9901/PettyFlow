const mongoose = require('mongoose');

const payrollSchema = new mongoose.Schema(
  {
    employeeId: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee', required: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    month: { type: String, required: true }, // Format: "YYYY-MM"
    // Calculation inputs
    workingDays: { type: Number, required: true },
    presentDays: { type: Number, required: true },
    paidLeaveDays: { type: Number, required: true },
    halfDays: { type: Number, required: true },
    absentDays: { type: Number, required: true },
    // Salary components
    baseSalary: { type: Number, required: true },
    perDaySalary: { type: Number, required: true },
    unpaidLeaveDeduction: { type: Number, default: 0 },
    overtimeHours: { type: Number, default: 0 },
    overtimePay: { type: Number, default: 0 },
    bonuses: { type: Number, default: 0 },
    deductions: { type: Number, default: 0 },
    finalSalary: { type: Number, required: true },
    // Adjustment details for payslip
    adjustmentDetails: [
      {
        type: { type: String, enum: ['bonus', 'deduction'] },
        label: String,
        amount: Number,
      },
    ],
    status: { type: String, enum: ['draft', 'generated'], default: 'generated' },
  },
  { timestamps: true }
);

// One payroll record per employee per month
payrollSchema.index({ employeeId: 1, month: 1 }, { unique: true });

module.exports = mongoose.model('Payroll', payrollSchema);
