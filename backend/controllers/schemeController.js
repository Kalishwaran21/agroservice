const Scheme = require('../models/Scheme');

// @desc    Get all active schemes
// @route   GET /api/schemes
// @access  Public
const getSchemes = async (req, res) => {
    try {
        const schemes = await Scheme.find({ isActive: true }).sort({ createdAt: -1 });
        res.json(schemes);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Create a new scheme
// @route   POST /api/schemes
// @access  Private/Admin
const createScheme = async (req, res) => {
    try {
        const { title, description, eligibility, applicationLink, deadline, tags } = req.body;
        const scheme = await Scheme.create({
            title, description, eligibility, applicationLink, deadline, tags
        });
        res.status(201).json(scheme);
    } catch (error) {
        console.error(error);
        res.status(400).json({ message: 'Invalid data' });
    }
};

module.exports = { getSchemes, createScheme };
