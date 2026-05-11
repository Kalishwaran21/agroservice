const User = require('../models/User');
const jwt = require('jsonwebtoken'); const bcrypt = require('bcryptjs');
const sendEmail = require('../utils/sendEmail');

const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, {
        expiresIn: '30d',
    });
};

// @desc    Auth user & get token
// @route   POST /api/auth/login
// @access  Public
const authUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ message: 'Please provide email and password' });
        }

        const user = await User.findOne({ email });

        if (user && (await user.matchPassword(password))) {
            res.json({
                _id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                district: user.district,
                address: user.address,
                phone: user.phone,
                token: generateToken(user._id),
            });
        } else {
            res.status(401).json({ message: 'Invalid email or password' });
        }
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ message: 'Server error during login' });
    }
};

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
const registerUser = async (req, res) => {
    const { name, email, password, role, phone, address, district } = req.body;

    const userExists = await User.findOne({ email });

    if (userExists) {
        res.status(400).json({ message: 'User already exists' });
        return;
    }

    // Generate 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const otpExpires = Date.now() + 10 * 60 * 1000; // 10 minutes

    const user = await User.create({
        name,
        email,
        password,
        role,
        phone,
        address,
        district,
        otp,
        otpExpires,
    });

    if (user) {
        // console.log(`Your OTP is: ${otp}`); // SIMULATION: Send email here
        try {
            await sendEmail({
                email: user.email,
                subject: 'Agro Services OTP Verification',
                message: `Your OTP is: ${otp}. It expires in 10 minutes.`
            });
            res.status(201).json({
                message: 'OTP sent to email',
                email: user.email,
            });
        } catch (error) {
            console.error("Email send error:", error);
            await User.deleteOne({ _id: user._id }); // Rollback user creation
            return res.status(500).json({ message: 'Email could not be sent. Please try again.' });
        }
    } else {
        res.status(400).json({ message: 'Invalid user data' });
    }
};

// @desc    Verify OTP and Login
// @route   POST /api/auth/verify-otp
// @access  Public
const verifyOtp = async (req, res) => {
    const { email, otp } = req.body;

    const user = await User.findOne({ email });

    if (user && user.otp === otp && user.otpExpires > Date.now()) {
        user.otp = undefined;
        user.otpExpires = undefined;
        await user.save();

        res.json({
            _id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            phone: user.phone,
            address: user.address,
            district: user.district,
            token: generateToken(user._id),
        });
    } else {
        res.status(400).json({ message: 'Invalid or expired OTP' });
    }
}

// @desc    Forgot Password - Send OTP
// @route   POST /api/auth/forgot-password
// @access  Public
const forgotPassword = async (req, res) => {
    try {
        const { email } = req.body;
        const user = await User.findOne({ email });

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        // Generate 6-digit OTP
        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        const otpExpires = Date.now() + 10 * 60 * 1000; // 10 minutes

        // Use updateOne to bypass validation (in case of missing fields like phone/address)
        await User.updateOne(
            { _id: user._id },
            { $set: { otp, otpExpires } }
        );

        // console.log(`Password Reset OTP for ${email} is: ${otp}`);

        try {
            await sendEmail({
                email: user.email,
                subject: 'Agro Services Password Reset OTP',
                message: `Your Password Reset OTP is: ${otp}. It expires in 10 minutes.`
            });
            res.json({ message: 'OTP sent to email' });
        } catch (error) {
            console.error("Email send error:", error);
            // Optional: Cleanup OTP if email fails? Maybe not necessary for forgot password as user exists.
            return res.status(500).json({ message: 'Email could not be sent. Please try again.' });
        }
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: error.message });
    }
};

// @desc    Reset Password
// @route   POST /api/auth/reset-password
// @access  Public
const resetPassword = async (req, res) => {
    try {
        const { email, otp, newPassword } = req.body;
        const user = await User.findOne({ email });

        if (user && user.otp === otp && user.otpExpires > Date.now()) {
            // Manual hashing to support updateOne (bypassing validation)
            const salt = await bcrypt.genSalt(10);
            const hashedPassword = await bcrypt.hash(newPassword, salt);

            await User.updateOne(
                { _id: user._id },
                {
                    $set: { password: hashedPassword },
                    $unset: { otp: 1, otpExpires: 1 }
                }
            );

            res.json({ message: 'Password updated successfully' });
        } else {
            res.status(400).json({ message: 'Invalid or expired OTP' });
        }
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: error.message });
    }
};

// @desc    Create Delivery User (Admin only)
// @route   POST /api/auth/create-delivery
// @access  Private/Admin
const createDeliveryUser = async (req, res) => {
    const { name, email, password, phone, address, district } = req.body;
    const fs = require('fs');
    const path = require('path');
    const logPath = path.join(__dirname, '../debug.log');

    const log = (msg) => {
        try {
            fs.appendFileSync(logPath, `[${new Date().toISOString()}] ${msg}\n`);
        } catch (e) { console.error(e); }
    };

    log(`CreateDeliveryUser: Request received for ${email}`);
    log(`Body: ${JSON.stringify(req.body)}`);

    try {
        const userExists = await User.findOne({ email });

        if (userExists) {
            log(`CreateDeliveryUser: User already exists - ${email}`);
            res.status(400).json({ message: 'User already exists' });
            return;
        }

        log(`CreateDeliveryUser: Creating user object...`);
        const user = await User.create({
            name,
            email,
            password,
            role: 'delivery-head',
            phone,
            address,
            district,
        });

        if (user) {
            log(`CreateDeliveryUser: User created successfully: ${user._id}`);
            res.status(201).json({
                _id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                phone: user.phone,
                address: user.address,
                district: user.district,
            });
        } else {
            log(`CreateDeliveryUser: User creation failed (no user returned)`);
            res.status(400).json({ message: 'Invalid user data' });
        }
    } catch (error) {
        log(`CreateDeliveryUser Error: ${error.message}`);
        console.error(error);
        res.status(400).json({ message: error.message });
    }
};

module.exports = { authUser, registerUser, verifyOtp, forgotPassword, resetPassword, createDeliveryUser };
