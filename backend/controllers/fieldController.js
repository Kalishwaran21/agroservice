const Field = require('../models/Field');

// @desc    Register a new field
// @route   POST /api/fields
// @access  Private
const createField = async (req, res) => {
    try {
        const { name, boundary, crop, area } = req.body;

        let field = await Field.create({
            user: req.user._id,
            name,
            boundary,
            crop, // the new field form already nests these inside 'crop'
            area
        });

        field = await field.populate('user', 'name district address role');

        res.status(201).json(field);
    } catch (error) {
        console.error(error);
        res.status(400).json({ message: 'Invalid field data' });
    }
};

// @desc    Get logged in user fields
// @route   GET /api/fields
// @access  Private
const getMyFields = async (req, res) => {
    try {
        const fields = await Field.find({ user: req.user._id });
        res.json(fields);
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Delete field
// @route   DELETE /api/fields/:id
// @access  Private
const deleteField = async (req, res) => {
    try {
        const field = await Field.findById(req.params.id);

        if (!field) {
            return res.status(404).json({ message: 'Field not found' });
        }

        if (field.user.toString() !== req.user._id.toString()) {
            return res.status(401).json({ message: 'Not authorized' });
        }

        await field.deleteOne();
        res.json({ message: 'Field removed' });
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Get all fields (for Farm Map visibility)
// @route   GET /api/fields/all
// @access  Private
const getAllFields = async (req, res) => {
    try {
        const fields = await Field.find({}).populate('user', 'name district address role');
        res.json(fields);
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
};

module.exports = { createField, getMyFields, deleteField, getAllFields };
