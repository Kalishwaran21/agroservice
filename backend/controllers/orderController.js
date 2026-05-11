const Order = require('../models/Order');
const sendEmail = require('../utils/sendEmail');

const generateEmailBody = (name, items, stageMsg, orderId, extraMsg = '') => {
    const itemsList = items.map(item => `  - ${item.name} (Product ID: ${item.product})`).join('\n');
    return `Hello ${name},\n\nTracking Update for Order ${orderId}:\nStatus: ${stageMsg}\n\nOrder Summary:\n${itemsList}\n\n${extraMsg}Thank you,\nAgro Services Team`;
};

// @desc    Create new order
// @route   POST /api/orders
// @access  Private
const User = require('../models/User'); // Import User model
const addOrderItems = async (req, res) => {
    try {
        const {
            orderItems,
            shippingAddress,
            paymentMethod,
            itemsPrice,
            taxPrice,
            shippingPrice,
            totalPrice,
        } = req.body;

        if (!orderItems || orderItems.length === 0) {
            return res.status(400).json({ message: 'No order items' });
        }

        // Determine Source Hub — use farmer's district (set on their profile)
        const farmerId = orderItems[0].farmer;
        const farmer = await User.findById(farmerId);
        const sourceHub = (farmer?.district || farmer?.address || 'Unknown').trim();

        // Determine Dest Hub — shipping address district is the most accurate (where buyer wants delivery);
        // fall back to the user's registered district if not specified in the shipping form
        const destHub = (
            shippingAddress.district ||   // ✅ Use the checkout form district first (e.g. Karur)
            req.user.district ||           // fallback: buyer's registered district (e.g. Dindigul)
            shippingAddress.city ||
            shippingAddress.address ||
            'Unknown'
        ).trim();

        const order = new Order({
            orderItems,
            buyer: req.user._id,
            shippingAddress,
            paymentMethod,
            itemsPrice,
            taxPrice,
            shippingPrice,
            totalPrice,
            sourceHub,
            destHub,
            logisticsStatus: 'Pending'
        });

        const createdOrder = await order.save();

        // Notify Buyer
        try {
            await sendEmail({
                email: req.user.email,
                subject: 'Order Placed Successfully',
                message: generateEmailBody(req.user.name || 'Customer', createdOrder.orderItems, 'Order Placed', createdOrder._id, 'Your order has been placed successfully. You can track your order status on your dashboard.\n\n')
            });
        } catch (emailErr) {
            console.error('Email send failed:', emailErr);
        }

        res.status(201).json(createdOrder);
    } catch (error) {
        console.error('Error creating order:', error);
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get order by ID
// @route   GET /api/orders/:id
// @access  Private
const getOrderById = async (req, res) => {
    try {
        const order = await Order.findById(req.params.id)
            .populate('buyer', 'name email')
            .populate('deliveryPerson', 'name email phone');

        if (order) {
            res.json(order);
        } else {
            res.status(404).json({ message: 'Order not found' });
        }
    } catch (error) {
        console.error('Error fetching order:', error);
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get logged in user orders
// @route   GET /api/orders/myorders
// @access  Private
const getMyOrders = async (req, res) => {
    try {
        const orders = await Order.find({ buyer: req.user._id }).sort('-createdAt');
        res.json(orders);
    } catch (error) {
        console.error('Error fetching my orders:', error);
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get assignments for delivery person (Head Deliver of a District)
// @route   GET /api/orders/delivery/assignments
// @access  Private (Delivery Only)
const getDeliveryAssignments = async (req, res) => {
    try {
        const rawDistrict = (req.user.district || req.user.address || '').trim();
        if (!rawDistrict) {
            return res.status(400).json({ message: 'Your account has no district set. Please update your profile.' });
        }

        // Use a case-insensitive PARTIAL match so "Madurai" matches "Madurai District" etc.
        // Escape special regex chars in district name first
        const escaped = rawDistrict.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const districtRegex = new RegExp(escaped, 'i');

        const orders = await Order.find({
            $or: [
                // SOURCE HUB actions (this admin's district is the source)
                { logisticsStatus: 'ReadyForPickup', sourceHub: districtRegex },
                { logisticsStatus: 'AtSourceHub',    sourceHub: districtRegex },

                // DESTINATION HUB actions (this admin's district is the destination)
                { logisticsStatus: 'InTransit',       destHub: districtRegex },
                { logisticsStatus: 'AtDestHub',        destHub: districtRegex },
                { logisticsStatus: 'OutForDelivery',   destHub: districtRegex },
            ]
        })
        .select('-pickupOtp -deliveryOtp')  // Never expose OTP fields to the frontend
        .populate('buyer',         'name email address phone district')
        .populate('orderItems.product')
        .populate('deliveryPerson', 'name email phone')
        .sort('-updatedAt');

        res.json(orders);
    } catch (error) {
        console.error('Error fetching delivery assignments:', error);
        res.status(500).json({ message: error.message });
    }
};


// @desc    Farmer Mark Order Ready
// @route   PUT /api/orders/:id/ready
// @access  Private (Farmer/Admin)
const markOrderReady = async (req, res) => {
    try {
        const order = await Order.findById(req.params.id).populate('buyer', 'name email');

        if (order) {
            order.deliveryStatus = 'Ready';
            order.logisticsStatus = 'ReadyForPickup';
            order.readyAt = Date.now();

            if (!order.sourceHub) {
                order.sourceHub = req.user.district || req.user.address;
            }

            const otp = Math.floor(100000 + Math.random() * 900000).toString();
            order.pickupOtp = otp;

            await order.save();

            // Notify Buyer
            try {
                await sendEmail({
                    email: order.buyer.email,
                    subject: 'Your Order is Ready for Pickup',
                    message: generateEmailBody(order.buyer.name || 'Customer', order.orderItems, 'Ready for Pickup', order._id, 'Your order is ready at the farm and will be picked up by our logistics partner soon.\n\n')
                });
            } catch (emailErr) {
                console.error('Email send failed:', emailErr);
            }

            res.json(order);
        } else {
            res.status(404).json({ message: 'Order not found' });
        }
    } catch (error) {
        console.error('Error marking order ready:', error);
        res.status(500).json({ message: error.message });
    }
};

// @desc    Delivery Accept Order
// @route   PUT /api/orders/:id/accept
// @access  Private (Delivery)
const acceptOrder = async (req, res) => {
    try {
        const order = await Order.findById(req.params.id);

        if (order) {
            if (order.deliveryPerson) {
                return res.status(400).json({ message: 'Order already assigned' });
            }

            order.deliveryPerson = req.user._id;
            await order.save();
            res.json(order);
        } else {
            res.status(404).json({ message: 'Order not found' });
        }
    } catch (error) {
        console.error('Error accepting order:', error);
        res.status(500).json({ message: error.message });
    }
};


// @desc    Delivery Verify Pickup (Farmer -> Source Hub)
// @route   PUT /api/orders/:id/pickup
// @access  Private (Delivery)
const verifyPickup = async (req, res) => {
    try {
        const { otp } = req.body;
        const order = await Order.findById(req.params.id).populate('buyer', 'name email');

        if (order) {
            if (order.pickupOtp === otp) {
                order.logisticsStatus = 'AtSourceHub';
                order.pickedUpAt = Date.now();
                order.atSourceHubAt = Date.now();
                order.pickupOtp = undefined;
                order.deliveryPerson = req.user._id;

                await order.save();

                // Notify Buyer
                try {
                    await sendEmail({
                        email: order.buyer.email,
                        subject: 'Your Order has been Picked Up',
                        message: generateEmailBody(order.buyer.name || 'Customer', order.orderItems, 'Picked Up', order._id, 'Your order has been picked up from the farmer and is at the source hub.\n\n')
                    });
                } catch (emailErr) {
                    console.error('Email send failed:', emailErr);
                }

                res.json(order);
            } else {
                res.status(400).json({ message: 'Invalid OTP' });
            }
        } else {
            res.status(404).json({ message: 'Order not found' });
        }
    } catch (error) {
        console.error('Error verifying pickup:', error);
        res.status(500).json({ message: error.message });
    }
};

// @desc    Ship Order (Source Hub -> In Transit)
// @route   PUT /api/orders/:id/ship
// @access  Private (Delivery)
const shipOrder = async (req, res) => {
    try {
        const order = await Order.findById(req.params.id).populate('buyer', 'name email');
        if (!order) {
            return res.status(404).json({ message: 'Order not found' });
        }

        // Source hub admin can override the destination hub district when shipping
        // This handles cross-district delivery: source admin sets which district hub should receive it
        if (req.body.destHub) {
            order.destHub = req.body.destHub.trim();
        }

        order.logisticsStatus = 'InTransit';
        order.deliveryStatus  = 'Shipped';
        order.shippedAt       = Date.now();
        order.inTransitAt     = Date.now();
        // Clear deliveryPerson so destination hub can assign a new partner for last-mile
        order.deliveryPerson  = undefined;
        await order.save();

        // Notify Buyer
        try {
            await sendEmail({
                email: order.buyer.email,
                subject: 'Your Order is In Transit',
                message: generateEmailBody(order.buyer.name || 'Customer', order.orderItems, 'In Transit', order._id, 'Your order has been shipped from the source hub and is in transit to your district.\n\n')
            });
        } catch (emailErr) {
            console.error('Email send failed:', emailErr);
        }

        res.json(order);
    } catch (error) {
        console.error('Error shipping order:', error);
        res.status(500).json({ message: error.message });
    }
};

// @desc    Receive Order at Destination Hub (In Transit -> At Dest Hub)
// @route   PUT /api/orders/:id/receive
// @access  Private (Delivery)
const receiveOrder = async (req, res) => {
    try {
        const order = await Order.findById(req.params.id).populate('buyer', 'name email');
        if (order) {
            order.logisticsStatus = 'AtDestHub';
            order.atDestHubAt = Date.now();
            await order.save();

            // Notify Buyer
            try {
                await sendEmail({
                    email: order.buyer.email,
                    subject: 'Your Order has Reached Destination Hub',
                    message: generateEmailBody(order.buyer.name || 'Customer', order.orderItems, 'At Destination Hub', order._id, "Your order has reached your district's destination hub. It will be out for delivery soon.\n\n")
                });
            } catch (emailErr) {
                console.error('Email send failed:', emailErr);
            }

            res.json(order);
        } else {
            res.status(404).json({ message: 'Order not found' });
        }
    } catch (error) {
        console.error('Error receiving order:', error);
        res.status(500).json({ message: error.message });
    }
};


// @desc    Delivery Mark Out for Delivery (At Dest Hub -> Out For Delivery)
// @route   PUT /api/orders/:id/out
// @access  Private (Delivery)
const markOutForDelivery = async (req, res) => {
    try {
        const order = await Order.findById(req.params.id).populate('buyer', 'name email');

        if (!order) {
            return res.status(404).json({ message: 'Order not found' });
        }

        // Only allow if order is at the destination hub
        if (order.logisticsStatus !== 'AtDestHub') {
            return res.status(400).json({ message: 'Order must be at destination hub before going out for delivery' });
        }

        order.deliveryStatus = 'Out for Delivery';
        order.logisticsStatus = 'OutForDelivery';
        order.outForDeliveryAt = Date.now();

        // Generate Delivery OTP for buyer
        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        order.deliveryOtp = otp;

        await order.save();

        // Notify Buyer with OTP
        try {
            await sendEmail({
                email: order.buyer.email,
                subject: 'Your Order is Out for Delivery',
                message: generateEmailBody(order.buyer.name || 'Customer', order.orderItems, 'Out for Delivery', order._id, `Your order is arriving today! Please provide this OTP to the delivery person to confirm delivery: ${otp}\n\n`)
            });
        } catch (emailErr) {
            console.error('Email send failed:', emailErr);
        }

        res.json(order);
    } catch (error) {
        console.error('Error marking out for delivery:', error);
        res.status(500).json({ message: error.message });
    }
};

// @desc    Delivery Verify Final Delivery (Out For Delivery -> Delivered)
// @route   PUT /api/orders/:id/deliver
// @access  Private (Delivery)
const verifyDelivery = async (req, res) => {
    try {
        const { otp } = req.body;
        const order = await Order.findById(req.params.id).populate('buyer', 'name email');

        if (!order) {
            return res.status(404).json({ message: 'Order not found' });
        }

        if (order.deliveryOtp === otp) {
            order.deliveryStatus = 'Delivered';
            order.logisticsStatus = 'Delivered';
            order.isDelivered = true;
            order.deliveredAt = Date.now();
            order.deliveryOtp = undefined;
            await order.save();

            // Notify Buyer
            try {
                await sendEmail({
                    email: order.buyer.email,
                    subject: 'Order Delivered Successfully',
                    message: generateEmailBody(order.buyer.name || 'Customer', order.orderItems, 'Delivered', order._id, 'Your order has been delivered successfully.\n\n')
                });
            } catch (emailErr) {
                console.error('Email send failed:', emailErr);
            }

            res.json(order);
        } else {
            res.status(400).json({ message: 'Invalid OTP' });
        }
    } catch (error) {
        console.error('Error verifying delivery:', error);
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get orders for logged in farmer (Incoming Orders)
// @route   GET /api/orders/farmer
// @access  Private (Farmer)
const getFarmerOrders = async (req, res) => {
    try {
        const orders = await Order.find({ 'orderItems.farmer': req.user._id })
            .populate('buyer', 'name email phone address')
            .sort('-createdAt');
        res.json(orders);
    } catch (error) {
        console.error('Error fetching farmer orders:', error);
        res.status(500).json({ message: error.message });
    }
};

// @desc    Head Delivery Assign Order to Partner
// @route   PUT /api/orders/:id/assign
// @access  Private (Delivery Head/Admin)
const assignOrderToPartner = async (req, res) => {
    try {
        const { partnerId } = req.body;
        if (!partnerId) {
            return res.status(400).json({ message: 'Partner ID is required' });
        }
        const order = await Order.findById(req.params.id);

        if (order) {
            order.deliveryPerson = partnerId;
            await order.save();
            res.json(order);
        } else {
            res.status(404).json({ message: 'Order not found' });
        }
    } catch (error) {
        console.error('Error assigning order:', error);
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    addOrderItems,
    getOrderById,
    getMyOrders,
    getFarmerOrders,
    getDeliveryAssignments,
    markOrderReady,
    acceptOrder,
    verifyPickup,
    shipOrder,
    receiveOrder,
    markOutForDelivery,
    verifyDelivery,
    assignOrderToPartner
};
