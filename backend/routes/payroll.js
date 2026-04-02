const express = require('express');
const router = express.Router();
const { generatePayroll, getPayroll, downloadPayslip } = require('../controllers/payrollController');
const { protect } = require('../middleware/auth');

router.use(protect);

router.post('/generate', generatePayroll);
router.get('/:month', getPayroll);
router.get('/:month/:employeeId/payslip', downloadPayslip);

module.exports = router;
