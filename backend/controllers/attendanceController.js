const Attendance = require('../models/Attendance');
const Employee = require('../models/Employee');

// @desc    Save or update attendance for one or many records
// @route   POST /api/attendance
const saveAttendance = async (req, res) => {
  try {
    // Supports bulk: { records: [{ employeeId, date, status }] }
    // Or single: { employeeId, date, status }
    const records = req.body.records || [req.body];

    if (!records.length) {
      return res.status(400).json({ success: false, message: 'No attendance records provided' });
    }

    const ops = records.map(({ employeeId, date, status }) => ({
      updateOne: {
        filter: { employeeId, date: new Date(date), userId: req.user._id },
        update: { $set: { employeeId, date: new Date(date), status, userId: req.user._id } },
        upsert: true,
      },
    }));

    await Attendance.bulkWrite(ops);

    res.json({ success: true, message: 'Attendance saved' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Get attendance for an employee (all or filtered by month)
// @route   GET /api/attendance/:employeeId?month=YYYY-MM
const getAttendance = async (req, res) => {
  try {
    const { employeeId } = req.params;
    const { month } = req.query;

    // Verify employee belongs to user
    const employee = await Employee.findOne({ _id: employeeId, userId: req.user._id });
    if (!employee) {
      return res.status(404).json({ success: false, message: 'Employee not found' });
    }

    let filter = { employeeId, userId: req.user._id };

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

// @desc    Get attendance for all employees for a given month
// @route   GET /api/attendance?month=YYYY-MM
const getMonthlyAttendance = async (req, res) => {
  try {
    const { month } = req.query;
    if (!month) {
      return res.status(400).json({ success: false, message: 'Month is required (YYYY-MM)' });
    }

    const [year, mon] = month.split('-').map(Number);
    const start = new Date(year, mon - 1, 1);
    const end = new Date(year, mon, 0, 23, 59, 59);

    const records = await Attendance.find({
      userId: req.user._id,
      date: { $gte: start, $lte: end },
    }).sort({ date: 1 });

    res.json({ success: true, data: records });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { saveAttendance, getAttendance, getMonthlyAttendance };
