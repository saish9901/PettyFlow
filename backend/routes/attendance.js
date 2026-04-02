const express = require('express');
const router = express.Router();
const { saveAttendance, getAttendance, getMonthlyAttendance } = require('../controllers/attendanceController');
const { protect } = require('../middleware/auth');

router.use(protect);

router.post('/', saveAttendance);
router.get('/', getMonthlyAttendance); // GET /api/attendance?month=YYYY-MM
router.get('/:employeeId', getAttendance); // GET /api/attendance/:employeeId?month=YYYY-MM

module.exports = router;
