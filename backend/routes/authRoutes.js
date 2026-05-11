const express = require('express');
const router = express.Router();
const { authUser, registerUser, verifyOtp, forgotPassword, resetPassword, createDeliveryUser } = require('../controllers/authController');
const { protect, admin } = require('../middleware/authMiddleware');

router.post('/register', registerUser);
router.post('/login', authUser);
router.post('/verify-otp', verifyOtp);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password', resetPassword);
router.post('/create-delivery', protect, admin, createDeliveryUser);

module.exports = router;
