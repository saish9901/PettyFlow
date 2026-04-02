const Employee = require('../models/Employee');

// @desc    Create employee
// @route   POST /api/employees
const createEmployee = async (req, res) => {
  try {
    const { name, role, salary, salaryType, joiningDate, bankDetails } = req.body;

    if (!name || !role || !salary || !joiningDate) {
      return res.status(400).json({ success: false, message: 'Name, role, salary, and joining date are required' });
    }

    const employee = await Employee.create({
      userId: req.user._id,
      name,
      role,
      salary,
      salaryType: salaryType || 'monthly',
      joiningDate,
      bankDetails: bankDetails || {},
    });

    res.status(201).json({ success: true, data: employee });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Get all employees for logged-in user
// @route   GET /api/employees
const getEmployees = async (req, res) => {
  try {
    const employees = await Employee.find({ userId: req.user._id }).sort({ createdAt: -1 });
    res.json({ success: true, count: employees.length, data: employees });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Update employee
// @route   PUT /api/employees/:id
const updateEmployee = async (req, res) => {
  try {
    const employee = await Employee.findOne({ _id: req.params.id, userId: req.user._id });

    if (!employee) {
      return res.status(404).json({ success: false, message: 'Employee not found' });
    }

    const allowedFields = ['name', 'role', 'salary', 'salaryType', 'joiningDate', 'isActive', 'bankDetails'];
    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) employee[field] = req.body[field];
    });

    await employee.save();
    res.json({ success: true, data: employee });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Delete employee
// @route   DELETE /api/employees/:id
const deleteEmployee = async (req, res) => {
  try {
    const employee = await Employee.findOneAndDelete({ _id: req.params.id, userId: req.user._id });

    if (!employee) {
      return res.status(404).json({ success: false, message: 'Employee not found' });
    }

    res.json({ success: true, message: 'Employee removed' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { createEmployee, getEmployees, updateEmployee, deleteEmployee };
