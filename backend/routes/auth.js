const express = require('express');
const router = express.Router();
const { register, login, getMe } = require('../controllers/authController');
const { protect } = require('../middleware/auth');

router.post('/register', register);
router.post('/login', login);
router.get('/me', protect, getMe);

// Admin gets their invite code for sharing with employees
router.get('/invite-code', protect, (req, res) => {
  res.json({ success: true, data: { inviteCode: req.user.inviteCode, businessName: req.user.businessName } });
});

module.exports = router;
