const express = require('express');
const router = express.Router();
const { verifyEmployee } = require('../middleware/auth');
const {
  getMe, getMyPayslip, getMyAttendance, markMyAttendance,
  getMyAdjustments, getMyPayrollMonths,
} = require('../controllers/employeeDataController');

router.use(verifyEmployee);

router.get('/me', getMe);
router.get('/payslip/:month', getMyPayslip);
router.get('/attendance', getMyAttendance);
router.post('/attendance', markMyAttendance);
router.get('/adjustments', getMyAdjustments);
router.get('/payroll-months', getMyPayrollMonths);

module.exports = router;

