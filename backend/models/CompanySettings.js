const mongoose = require('mongoose');

const companySettingsSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    // Salary cycle: salary is paid on this day each month
    // Cycle spans: salaryDay of prev month → (salaryDay - 1) of current month
    salaryDay: { type: Number, default: 1, min: 1, max: 31 },
    // Working days — used for per-day salary calculation
    workingDaysPerMonth: { type: Number, default: 26 },
    workingHoursPerDay: { type: Number, default: 8 },
    // Statutory deductions (percentages of base salary)
    taxPercentage: { type: Number, default: 0, min: 0, max: 100 },
    pfPercentage:  { type: Number, default: 0, min: 0, max: 100 },
    // Fixed monthly deductions
    professionalTax: { type: Number, default: 0 },
    // Flexible extra deductions: [{ label: 'ESI', amount: 500 }]
    otherDeductions: [
      {
        label:  { type: String, trim: true },
        amount: { type: Number, default: 0 },
      },
    ],
  },
  { timestamps: true }
);

module.exports = mongoose.model('CompanySettings', companySettingsSchema);
