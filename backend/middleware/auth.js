const jwt = require('jsonwebtoken');
const User = require('../models/User');
const EmployeeAuth = require('../models/EmployeeAuth');

// --- Admin middleware ---
const protect = async (req, res, next) => {
  let token;
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }
  if (!token) return res.status(401).json({ success: false, message: 'Not authorized, no token' });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    if (decoded.role === 'employee') {
      return res.status(403).json({ success: false, message: 'Admin access required' });
    }
    req.user = await User.findById(decoded.id).select('-password');
    if (!req.user) return res.status(401).json({ success: false, message: 'User not found' });
    next();
  } catch {
    return res.status(401).json({ success: false, message: 'Not authorized, token failed' });
  }
};

// --- Employee middleware ---
const verifyEmployee = async (req, res, next) => {
  let token;
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }
  if (!token) return res.status(401).json({ success: false, message: 'Not authorized, no token' });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    if (decoded.role !== 'employee') {
      return res.status(403).json({ success: false, message: 'Employee access required' });
    }
    req.employeeAuth = await EmployeeAuth.findById(decoded.id).select('-password');
    if (!req.employeeAuth) return res.status(401).json({ success: false, message: 'Employee not found' });
    next();
  } catch {
    return res.status(401).json({ success: false, message: 'Not authorized, token failed' });
  }
};

module.exports = { protect, verifyEmployee };
