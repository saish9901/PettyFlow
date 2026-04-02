const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Employee = require('../models/Employee');
const EmployeeAuth = require('../models/EmployeeAuth');

const genToken = (id, role) => jwt.sign({ id, role }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRE || '7d' });

// @desc    Employee self-registration using admin invite code
// @route   POST /api/employee-auth/register
const registerEmployee = async (req, res) => {
  try {
    const { name, email, password, joiningDate, inviteCode, bankDetails } = req.body;

    if (!name || !email || !password || !joiningDate || !inviteCode) {
      return res.status(400).json({ success: false, message: 'All fields including invite code are required' });
    }

    // 1. Validate invite code → find admin
    const admin = await User.findOne({ inviteCode: inviteCode.trim().toUpperCase() });
    if (!admin) {
      return res.status(400).json({ success: false, message: 'Invalid invite code. Please check with your employer.' });
    }

    // 2. Check for duplicate email in EmployeeAuth
    const existing = await EmployeeAuth.findOne({ email });
    if (existing) {
      return res.status(400).json({ success: false, message: 'An account with this email already exists' });
    }

    // 3. Create EmployeeAuth record
    const empAuth = await EmployeeAuth.create({
      name, email, password, joiningDate, adminId: admin._id, bankDetails: bankDetails || {},
    });

    // 4. Check if admin already manually added this employee (match by email)
    let employee = await Employee.findOne({ email, userId: admin._id });

    if (employee) {
      // Link existing employee to the new auth record
      employee.employeeAuthId = empAuth._id;
      await employee.save();
    } else {
      // Create a new Employee record (admin can set salary/role later)
      employee = await Employee.create({
        userId: admin._id,
        name,
        email,
        role: 'Employee',       // admin can update this
        salary: 0,              // admin must set salary
        salaryType: 'monthly',
        joiningDate,
        isActive: true,
        bankDetails: bankDetails || {},
        employeeAuthId: empAuth._id,
      });
    }

    // 5. Link employeeId back to EmployeeAuth
    empAuth.employeeId = employee._id;
    await empAuth.save();

    res.status(201).json({
      success: true,
      data: {
        _id: empAuth._id,
        name: empAuth.name,
        email: empAuth.email,
        businessName: admin.businessName,
        token: genToken(empAuth._id, 'employee'),
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Employee login
// @route   POST /api/employee-auth/login
const loginEmployee = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required' });
    }

    const empAuth = await EmployeeAuth.findOne({ email });
    if (!empAuth || !(await empAuth.matchPassword(password))) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    const admin = await User.findById(empAuth.adminId).select('businessName');

    res.json({
      success: true,
      data: {
        _id: empAuth._id,
        name: empAuth.name,
        email: empAuth.email,
        employeeId: empAuth.employeeId,
        businessName: admin?.businessName,
        token: genToken(empAuth._id, 'employee'),
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { registerEmployee, loginEmployee };
