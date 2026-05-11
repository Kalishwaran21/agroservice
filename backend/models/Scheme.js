const mongoose = require('mongoose');

const schemeSchema = mongoose.Schema({
    title: { type: String, required: true },
    description: { type: String, required: true },
    eligibility: { type: String, required: true },
    applicationLink: { type: String },
    deadline: { type: Date },
    tags: [{ type: String }], // e.g. ["Subsidy", "Insurance"]
    isActive: { type: Boolean, default: true }
}, { timestamps: true });

module.exports = mongoose.model('Scheme', schemeSchema);
