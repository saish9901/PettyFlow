const Employee = require('../models/Employee');
const EmployeeAuth = require('../models/EmployeeAuth');
const Payroll = require('../models/Payroll');
const Attendance = require('../models/Attendance');
const Adjustment = require('../models/Adjustment');
const User = require('../models/User');
const CompanySettings = require('../models/CompanySettings');

// @desc    Get employee's own profile + admin business info
// @route   GET /api/employee/me
const getMe = async (req, res) => {
  try {
    const empAuth = req.employeeAuth;
    const employee = await Employee.findById(empAuth.employeeId);
    const admin    = await User.findById(empAuth.adminId).select('businessName');
    const settings = await CompanySettings.findOne({ userId: empAuth.adminId });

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
        companySettings: settings
          ? {
              salaryDay: settings.salaryDay,
              workingDaysPerMonth: settings.workingDaysPerMonth,
            }
          : { salaryDay: 1, workingDaysPerMonth: 26 },
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Get employee's payroll for a specific month (with salary visibility control)
// @route   GET /api/employee/payslip/:month
const getMyPayslip = async (req, res) => {
  try {
    const empAuth = req.employeeAuth;
    const { month } = req.params;

    if (!empAuth.employeeId) {
      return res.status(404).json({ success: false, message: 'Payroll profile not set up. Contact your employer.' });
    }

    // Salary visibility: only allow access on/after salaryDay of the CURRENT month
    const settings  = await CompanySettings.findOne({ userId: empAuth.adminId });
    const salaryDay = settings?.salaryDay || 1;

    const [reqYear, reqMon] = month.split('-').map(Number);
    const today = new Date();
    const currentYear  = today.getFullYear();
    const currentMonth = today.getMonth() + 1; // 1-indexed
    const currentDay   = today.getDate();

    // Block access if requesting the CURRENT month's payslip before salary day
    const isCurrentMonth = reqYear === currentYear && reqMon === currentMonth;
    const isBeforeSalaryDay = currentDay < salaryDay;

    if (isCurrentMonth && isBeforeSalaryDay) {
      return res.status(403).json({
        success: false,
        locked: true,
        salaryDay,
        message: `Your salary for this month will be available on the ${salaryDay}${ordinal(salaryDay)} of each month.`,
      });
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

    if (!empAuth.employeeId) return res.json({ success: true, data: [] });

    let filter = { employeeId: empAuth.employeeId };
    if (month) {
      const [year, mon] = month.split('-').map(Number);
      filter.date = { $gte: new Date(year, mon - 1, 1), $lte: new Date(year, mon, 0, 23, 59, 59) };
    }

    const records = await Attendance.find(filter).sort({ date: 1 });
    res.json({ success: true, data: records });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Employee marks their own attendance
// @route   POST /api/employee/attendance
const markMyAttendance = async (req, res) => {
  try {
    const empAuth = req.employeeAuth;

    if (!empAuth.employeeId) {
      return res.status(400).json({ success: false, message: 'Your payroll profile is not set up yet. Contact your employer.' });
    }

    const { date, status } = req.body;
    if (!date || !status) {
      return res.status(400).json({ success: false, message: 'Date and status are required' });
    }

    const validStatuses = ['present', 'absent', 'paid_leave', 'half_day'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ success: false, message: `Status must be one of: ${validStatuses.join(', ')}` });
    }

    // Normalise to strict UTC midnight so the stored date always matches
    // the calendar date the employee intended, regardless of server timezone.
    const parsedDate = new Date(`${date}T00:00:00.000Z`);
    if (isNaN(parsedDate.getTime())) {
      return res.status(400).json({ success: false, message: 'Invalid date format. Use YYYY-MM-DD.' });
    }

    // Block future dates
    const today = new Date();
    today.setHours(23, 59, 59, 999);
    if (parsedDate > today) {
      return res.status(400).json({ success: false, message: 'Cannot mark attendance for future dates' });
    }

    // Upsert — update if already marked for that day, create otherwise
    const record = await Attendance.findOneAndUpdate(
      { employeeId: empAuth.employeeId, date: parsedDate },
      {
        employeeId: empAuth.employeeId,
        userId: empAuth.adminId, // link to admin for payroll queries
        date: parsedDate,
        status,
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    res.json({ success: true, data: record });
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

    const records = await Payroll.find(
      { employeeId: empAuth.employeeId },
      'month finalSalary'
    ).sort({ month: -1 });
    res.json({ success: true, data: records });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Helper: ordinal suffix
function ordinal(n) {
  const s = ['th', 'st', 'nd', 'rd'];
  const v = n % 100;
  return s[(v - 20) % 10] || s[v] || s[0];
}

module.exports = {
  getMe,
  getMyPayslip,
  getMyAttendance,
  markMyAttendance,
  getMyAdjustments,
  getMyPayrollMonths,
};
