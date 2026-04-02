const express = require('express');
const router = express.Router();
const { saveOvertime, getOvertimeByMonth } = require('../controllers/overtimeController');
const { protect } = require('../middleware/auth');

router.use(protect);

router.post('/', saveOvertime);
router.get('/', getOvertimeByMonth); // GET /api/overtime?month=YYYY-MM

module.exports = router;
