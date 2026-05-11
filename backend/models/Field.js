const mongoose = require('mongoose');

const fieldSchema = mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: 'User'
    },
    name: {
        type: String,
        required: true
    },
    boundary: {
        type: [[Number]], // Array of [lat, lng] arrays
        required: true
    },
    area: {
        type: Number, // In hectares or acres
    },
    crop: {
        name: { type: String, required: true },
        variety: { type: String },
        season: {
            type: String,
            enum: ['Kharif (Monsoon)', 'Rabi (Winter)', 'Zaid (Summer)', 'All-Year'],
            default: 'Kharif (Monsoon)'
        },
        plantingDate: { type: Date },
        stage: {
            type: String,
            enum: ['Sowing', 'Vegetative', 'Flowering', 'Harvesting', 'Post-Harvest'],
            default: 'Sowing'
        }
    }
}, { timestamps: true });

module.exports = mongoose.model('Field', fieldSchema);
