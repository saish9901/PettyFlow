const mongoose = require('mongoose');

const payrollSchema = new mongoose.Schema(
  {
    employeeId: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee', required: true },
    userId:     { type: mongoose.Schema.Types.ObjectId, ref: 'User',     required: true },
    month:      { type: String, required: true }, // "YYYY-MM" — label month

    // Salary cycle date range used for this payroll
    cycleStart: { type: Date },
    cycleEnd:   { type: Date },

    // Attendance counts
    workingDays:   { type: Number, required: true },
    effectiveDays: { type: Number, default: 0 }, // adjusted for pro-ration
    presentDays:   { type: Number, required: true },
    paidLeaveDays: { type: Number, required: true },
    halfDays:      { type: Number, required: true },
    absentDays:    { type: Number, required: true },

    // Pro-ration
    isProRated:    { type: Boolean, default: false },
    proRatedDays:  { type: Number, default: 0 }, // days in cycle after joining

    // Core salary components
    baseSalary:           { type: Number, required: true },
    perDaySalary:         { type: Number, required: true },
    unpaidLeaveDeduction: { type: Number, default: 0 },
    overtimeHours:        { type: Number, default: 0 },
    overtimePay:          { type: Number, default: 0 },
    bonuses:              { type: Number, default: 0 },
    deductions:           { type: Number, default: 0 },

    // Company-level statutory deductions
    taxAmount:        { type: Number, default: 0 },
    pfAmount:         { type: Number, default: 0 },
    professionalTax:  { type: Number, default: 0 },
    otherDeductTotal: { type: Number, default: 0 },
    otherDeductDetails: [{ label: String, amount: Number }],

    finalSalary: { type: Number, required: true },

    adjustmentDetails: [
      {
        type:   { type: String, enum: ['bonus', 'deduction'] },
        label:  String,
        amount: Number,
      },
    ],
    status: { type: String, enum: ['draft', 'generated'], default: 'generated' },
  },
  { timestamps: true }
);

payrollSchema.index({ employeeId: 1, month: 1 }, { unique: true });

module.exports = mongoose.model('Payroll', payrollSchema);

