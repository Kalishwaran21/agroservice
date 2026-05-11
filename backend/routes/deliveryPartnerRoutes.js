const express = require('express');
const router = express.Router();
const DeliveryPartner = require('../models/DeliveryPartner');
const User = require('../models/User');
const sendEmail = require('../utils/sendEmail');
const { protect } = require('../middleware/authMiddleware');

// @route   GET /api/delivery-partners
// @desc    Get all delivery partners for the logged-in head admin's district
// @access  Private (delivery role)
router.get('/', protect, async (req, res) => {
    try {
        console.log(`GET /api/delivery-partners - User: ${req.user.email}, Role: ${req.user.role}, District: ${req.user.district}, Address: ${req.user.address}`);
        
        if (req.user.role !== 'delivery-head' && req.user.role !== 'admin' && req.user.role !== 'delivery') {
            console.warn(`Access denied for user: ${req.user.email}`);
            return res.status(403).json({ message: 'Access denied. Account must be a delivery role.' });
        }

        const query = {
            district: { $regex: new RegExp(`^${req.user.district || req.user.address}$`, 'i') }
        };
        console.log(`Querying partners with: ${JSON.stringify(query)}`);

        const partners = await DeliveryPartner.find(query).sort({ createdAt: -1 });
        console.log(`Found ${partners.length} partners`);

        res.json(partners);
    } catch (error) {
        console.error('Error in GET /api/delivery-partners:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// @route   POST /api/delivery-partners
// @desc    Create a new delivery partner
// @access  Private (delivery role)
router.post('/', protect, async (req, res) => {
    try {
        if (req.user.role !== 'delivery-head' && req.user.role !== 'admin') {
            return res.status(403).json({ message: 'Access denied. Account must be a Delivery Head or Admin.' });
        }

        const { name, email, phone, vehicleType, vehicleNumber, licenseNumber } = req.body;

        // Check if partner or user already exists
        const existingPartner = await DeliveryPartner.findOne({ email });
        const existingUser = await User.findOne({ email });

        if (existingPartner || existingUser) {
            return res.status(400).json({ message: 'User or Partner with this email already exists' });
        }

        // Generate 8-digit random pin
        const passwordPin = Math.floor(10000000 + Math.random() * 90000000).toString();

        // Create User account for login
        const user = await User.create({
            name,
            email,
            password: passwordPin, // This will be hashed by User model pre-save hook
            role: 'delivery',
            phone,
            address: req.user.address,
            district: req.user.district || req.user.address // Use district as priority
        });

        // Create Delivery Partner record
        const partner = await DeliveryPartner.create({
            name,
            email,
            phone,
            vehicleType,
            vehicleNumber,
            licenseNumber,
            district: req.user.district || req.user.address,
            assignedBy: req.user._id,
            passwordPin, // Store plain pin to show to Head Admin
            userId: user._id // Link to user account
        });

        // Send email to delivery partner
        try {
            await sendEmail({
                email: partner.email,
                subject: 'Delivery Partner Registration Complete',
                message: `Congratulations ${partner.name}! You have been registered as a Delivery Partner for ${partner.district}.\n\nYour login credentials are:\nEmail: ${partner.email}\nPassword Pin: ${passwordPin}\n\nPlease use these to login to your dashboard.`
            });
        } catch (emailError) {
            console.error('Email send failed:', emailError);
            // We don't roll back here as the account is created, but we log the error
        }

        res.status(201).json(partner);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
});

// @route   PUT /api/delivery-partners/:id
// @desc    Update delivery partner status
// @access  Private (delivery role)
router.put('/:id', protect, async (req, res) => {
    try {
        if (req.user.role !== 'delivery-head' && req.user.role !== 'admin') {
            return res.status(403).json({ message: 'Access denied. Account must be a Delivery Head or Admin.' });
        }

        const partner = await DeliveryPartner.findById(req.params.id);

        if (!partner) {
            return res.status(404).json({ message: 'Partner not found' });
        }

        // Ensure the partner belongs to the same district (case-insensitive)
        const userDistrict = (req.user.district || req.user.address || '').trim().toLowerCase();
        const partnerDistrict = (partner.district || '').trim().toLowerCase();
        if (partnerDistrict !== userDistrict) {
            return res.status(403).json({ message: 'Access denied. Partner not in your district.' });
        }

        const { status, vehicleType, vehicleNumber, phone } = req.body;

        if (status) partner.status = status;
        if (vehicleType) partner.vehicleType = vehicleType;
        if (vehicleNumber) partner.vehicleNumber = vehicleNumber;
        if (phone) partner.phone = phone;

        await partner.save();
        res.json(partner);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
});

// @route   DELETE /api/delivery-partners/:id
// @desc    Delete a delivery partner
// @access  Private (delivery role)
router.delete('/:id', protect, async (req, res) => {
    try {
        if (req.user.role !== 'delivery-head' && req.user.role !== 'admin') {
            return res.status(403).json({ message: 'Access denied. Account must be a Delivery Head or Admin.' });
        }

        const partner = await DeliveryPartner.findById(req.params.id);

        if (!partner) {
            return res.status(404).json({ message: 'Partner not found' });
        }

        // Ensure the partner belongs to the same district (case-insensitive)
        const userDistrictDel = (req.user.district || req.user.address || '').trim().toLowerCase();
        const partnerDistrictDel = (partner.district || '').trim().toLowerCase();
        if (partnerDistrictDel !== userDistrictDel) {
            return res.status(403).json({ message: 'Access denied. Partner not in your district.' });
        }

        // Delete the corresponding User record
        await User.findOneAndDelete({ email: partner.email });

        // Delete the DeliveryPartner record
        await partner.deleteOne();

        res.json({ message: 'Partner and associated user record removed successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;
