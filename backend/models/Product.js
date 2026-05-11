const mongoose = require('mongoose');

const productSchema = mongoose.Schema({
    farmer: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: 'User'
    },
    name: { type: String, required: true },
    description: { type: String, required: true },
    price: { type: Number, required: true },
    category: { type: String, required: true },
    image: { type: String, required: true }, // URL to image
    quantity: { type: Number, required: true },
    unit: { type: String, required: true }, // e.g., kg, ton, piece
    location: {
        name: { type: String },
        city: { type: String },
        district: { type: String },
        postalCode: { type: String }
    }
}, { timestamps: true });

module.exports = mongoose.model('Product', productSchema);
