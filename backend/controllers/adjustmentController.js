const Adjustment = require('../models/Adjustment');
const Employee = require('../models/Employee');

// @desc    Add a bonus or deduction for an employee in a month
// @route   POST /api/adjustments
const createAdjustment = async (req, res) => {
  try {
    const { employeeId, month, type, label, amount, note } = req.body;

    if (!employeeId || !month || !type || !label || amount === undefined) {
      return res.status(400).json({ success: false, message: 'employeeId, month, type, label, and amount are required' });
    }

    const employee = await Employee.findOne({ _id: employeeId, userId: req.user._id });
    if (!employee) {
      return res.status(404).json({ success: false, message: 'Employee not found' });
    }

    const adjustment = await Adjustment.create({
      employeeId,
      userId: req.user._id,
      month,
      type,
      label,
      amount,
      note,
    });

    res.status(201).json({ success: true, data: adjustment });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Get adjustments for a month (optionally by employee)
// @route   GET /api/adjustments?month=YYYY-MM&employeeId=xxx
const getAdjustments = async (req, res) => {
  try {
    const { month, employeeId } = req.query;
    if (!month) {
      return res.status(400).json({ success: false, message: 'Month is required (YYYY-MM)' });
    }

    const filter = { userId: req.user._id, month };
    if (employeeId) filter.employeeId = employeeId;

    const adjustments = await Adjustment.find(filter).populate('employeeId', 'name role');
    res.json({ success: true, data: adjustments });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Delete an adjustment
// @route   DELETE /api/adjustments/:id
const deleteAdjustment = async (req, res) => {
  try {
    const adjustment = await Adjustment.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!adjustment) {
      return res.status(404).json({ success: false, message: 'Adjustment not found' });
    }
    res.json({ success: true, message: 'Adjustment removed' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { createAdjustment, getAdjustments, deleteAdjustment };
