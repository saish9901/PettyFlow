const Employee = require('../models/Employee');
const EmployeeAuth = require('../models/EmployeeAuth');
const Payroll = require('../models/Payroll');
const Attendance = require('../models/Attendance');
const Adjustment = require('../models/Adjustment');
const User = require('../models/User');

// @desc    Get employee's own profile + admin business info
// @route   GET /api/employee/me
const getMe = async (req, res) => {
  try {
    const empAuth = req.employeeAuth;
    const employee = await Employee.findById(empAuth.employeeId);
    const admin = await User.findById(empAuth.adminId).select('businessName');

    res.json({
      success: true,
      data: {
        auth: {
          _id: empAuth._id,
          name: empAuth.name,
          email: empAuth.email,
          joiningDate: empAuth.joiningDate,
          bankDetails: empAuth.bankDetails,
        },
        employee: employee || null,
        businessName: admin?.businessName,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Get employee's payroll for a specific month
// @route   GET /api/employee/payslip/:month
const getMyPayslip = async (req, res) => {
  try {
    const empAuth = req.employeeAuth;
    const { month } = req.params;

    if (!empAuth.employeeId) {
      return res.status(404).json({ success: false, message: 'Payroll not yet set up. Contact your employer.' });
    }

    const payroll = await Payroll.findOne({ employeeId: empAuth.employeeId, month })
      .populate('employeeId', 'name role salary salaryType bankDetails');

    if (!payroll) {
      return res.status(404).json({ success: false, message: `Payroll not generated for ${month}` });
    }

    res.json({ success: true, data: payroll });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Get employee's attendance for a month
// @route   GET /api/employee/attendance?month=YYYY-MM
const getMyAttendance = async (req, res) => {
  try {
    const empAuth = req.employeeAuth;
    const { month } = req.query;

    if (!empAuth.employeeId) {
      return res.json({ success: true, data: [] });
    }

    let filter = { employeeId: empAuth.employeeId };
    if (month) {
      const [year, mon] = month.split('-').map(Number);
      const start = new Date(year, mon - 1, 1);
      const end = new Date(year, mon, 0, 23, 59, 59);
      filter.date = { $gte: start, $lte: end };
    }

    const records = await Attendance.find(filter).sort({ date: 1 });
    res.json({ success: true, data: records });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Get employee's bonuses and deductions for a month
// @route   GET /api/employee/adjustments?month=YYYY-MM
const getMyAdjustments = async (req, res) => {
  try {
    const empAuth = req.employeeAuth;
    const { month } = req.query;

    if (!empAuth.employeeId) return res.json({ success: true, data: [] });

    const filter = { employeeId: empAuth.employeeId };
    if (month) filter.month = month;

    const adjustments = await Adjustment.find(filter);
    res.json({ success: true, data: adjustments });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Get all available payroll months for employee
// @route   GET /api/employee/payroll-months
const getMyPayrollMonths = async (req, res) => {
  try {
    const empAuth = req.employeeAuth;
    if (!empAuth.employeeId) return res.json({ success: true, data: [] });

    const records = await Payroll.find({ employeeId: empAuth.employeeId }, 'month finalSalary').sort({ month: -1 });
    res.json({ success: true, data: records });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { getMe, getMyPayslip, getMyAttendance, getMyAdjustments, getMyPayrollMonths };
