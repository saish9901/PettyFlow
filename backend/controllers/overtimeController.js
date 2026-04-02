const Overtime = require('../models/Overtime');
const Employee = require('../models/Employee');

// @desc    Save or update overtime for an employee in a month
// @route   POST /api/overtime
const saveOvertime = async (req, res) => {
  try {
    const { employeeId, month, hours, ratePerHour, note } = req.body;

    if (!employeeId || !month || hours === undefined) {
      return res.status(400).json({ success: false, message: 'employeeId, month, and hours are required' });
    }

    const employee = await Employee.findOne({ _id: employeeId, userId: req.user._id });
    if (!employee) {
      return res.status(404).json({ success: false, message: 'Employee not found' });
    }

    const overtime = await Overtime.findOneAndUpdate(
      { employeeId, month, userId: req.user._id },
      { hours, ratePerHour: ratePerHour || null, note, userId: req.user._id },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    res.json({ success: true, data: overtime });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Get overtime records for a month
// @route   GET /api/overtime?month=YYYY-MM
const getOvertimeByMonth = async (req, res) => {
  try {
    const { month } = req.query;
    if (!month) {
      return res.status(400).json({ success: false, message: 'Month is required (YYYY-MM)' });
    }

    const records = await Overtime.find({ userId: req.user._id, month }).populate('employeeId', 'name role');
    res.json({ success: true, data: records });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { saveOvertime, getOvertimeByMonth };
