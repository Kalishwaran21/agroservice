const mongoose = require('mongoose');

const orderSchema = mongoose.Schema({
    buyer: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: 'User'
    },
    orderItems: [
        {
            name: { type: String, required: true },
            qty: { type: Number, required: true },
            image: { type: String, required: true },
            price: { type: Number, required: true },
            product: {
                type: mongoose.Schema.Types.ObjectId,
                required: true,
                ref: 'Product'
            },
            farmer: {
                type: mongoose.Schema.Types.ObjectId,
                required: true,
                ref: 'User'
            }
        }
    ],
    shippingAddress: {
        fullName: { type: String, required: true },
        phoneNumber: { type: String, required: true },
        address: { type: String, required: true },
        city: { type: String },
        district: { type: String },   // Added for hub matching
        state: { type: String },
        postalCode: { type: String },
        country: { type: String },
    },
    paymentMethod: { type: String, required: true },
    paymentResult: {
        id: { type: String },
        status: { type: String },
        update_time: { type: String },
        email_address: { type: String },
    },
    totalPrice: { type: Number, required: true },
    isPaid: { type: Boolean, required: true, default: false },
    paidAt: { type: Date },
    isDelivered: { type: Boolean, required: true, default: false },
    deliveredAt: { type: Date },
    deliveryStatus: {
        type: String,
        enum: ['Pending', 'Ready', 'Shipped', 'Out for Delivery', 'Delivered'],
        default: 'Pending'
    },
    // New fields for granular logistics tracking
    logisticsStatus: {
        type: String,
        enum: [
            'Pending',           // Order created
            'ReadyForPickup',    // Farmer marked ready
            'AssignedToPickup',  // Assigned to runner/head
            'PickedUp',          // Collected from farmer
            'AtSourceHub',       // Arrived at farmer's district hub
            'InTransit',         // Moving between hubs
            'AtDestHub',         // Arrived at buyer's district hub
            'OutForDelivery',    // Out to buyer
            'Delivered'          // Final confirmed delivery
        ],
        default: 'Pending'
    },
    sourceHub: { type: String }, // District of farmer
    destHub: { type: String },   // District of buyer

    deliveryPerson: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    pickupOtp: { type: String },
    deliveryOtp: { type: String },

    // Timestamps for each stage
    readyAt: { type: Date },
    pickedUpAt: { type: Date },
    atSourceHubAt: { type: Date },
    inTransitAt: { type: Date },
    atDestHubAt: { type: Date },
    outForDeliveryAt: { type: Date },
}, { timestamps: true });

module.exports = mongoose.model('Order', orderSchema);
