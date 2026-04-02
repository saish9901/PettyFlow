const mongoose = require('mongoose');

const employeeSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    name: { type: String, required: true, trim: true },
    role: { type: String, required: true, trim: true },
    salary: { type: Number, required: true, min: 0 },
    salaryType: { type: String, enum: ['monthly', 'daily'], default: 'monthly' },
    joiningDate: { type: Date, required: true },
    isActive: { type: Boolean, default: true },
    email: { type: String, trim: true, lowercase: true },      // set when employee self-registers
    employeeAuthId: { type: mongoose.Schema.Types.ObjectId, ref: 'EmployeeAuth' }, // link to self-registered login
    bankDetails: {
      accountNumber: { type: String, trim: true },
      bankName: { type: String, trim: true },
      ifscCode: { type: String, trim: true },
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Employee', employeeSchema);
