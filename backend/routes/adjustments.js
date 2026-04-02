const express = require('express');
const router = express.Router();
const { createAdjustment, getAdjustments, deleteAdjustment } = require('../controllers/adjustmentController');
const { protect } = require('../middleware/auth');

router.use(protect);

router.post('/', createAdjustment);
router.get('/', getAdjustments); // GET /api/adjustments?month=YYYY-MM
router.delete('/:id', deleteAdjustment);

module.exports = router;
