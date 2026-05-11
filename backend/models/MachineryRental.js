const mongoose = require('mongoose');

const machineryRentalSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
    },
    description: {
        type: String,
        required: true,
    },
    pricePerHour: {
        type: Number,
        required: true,
    },
    image: {
        type: String,
        required: true,
    },
    owner: {
        type: String, // Storing owner name or ID as string for simplicity related to "all users can upload" request, or ideally ObjectId if auth is strict. 
        // Given the prompt "all users can be upload", and the auth context in the file list, I'll assume we might want to link it to a user if logged in, but let's keep it flexible or use the existing User model if possible. 
        // Implementation plan said ObjectId ref User. Let's stick to that for better quality.
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    contact: {
        type: String,
        required: true,
    },
    location: {
        type: String,
        required: true,
    },
}, {
    timestamps: true,
});

module.exports = mongoose.model('MachineryRental', machineryRentalSchema);
