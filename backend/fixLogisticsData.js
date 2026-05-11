const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Order = require('./models/Order');
const User = require('./models/User');
const Product = require('./models/Product');

dotenv.config();

const updateOrders = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('MongoDB Connected');

        // Update Users first to ensure they all have a district (default to Dindigul for demo data)
        const userUpdate = await User.updateMany(
            { district: { $exists: false } },
            { $set: { district: 'Dindigul' } }
        );
        console.log(`Updated ${userUpdate.modifiedCount} users with default district.`);

        const orders = await Order.find();
        let updatedCount = 0;

        for (const order of orders) {
            let changed = false;

            // Update Source Hub From Farmer
            if (order.orderItems && order.orderItems.length > 0) {
                const farmerId = order.orderItems[0].farmer;
                const farmer = await User.findById(farmerId);
                if (farmer) {
                    const newSource = farmer.district || farmer.address;
                    if (order.sourceHub !== newSource) {
                        order.sourceHub = newSource;
                        changed = true;
                    }
                }
            }

            // Update Dest Hub From Buyer
            if (order.buyer) {
                const buyer = await User.findById(order.buyer);
                if (buyer) {
                    const newDest = buyer.district || buyer.address;
                    if (order.destHub !== newDest) {
                        order.destHub = newDest;
                        changed = true;
                    }
                }
            }

            if (changed) {
                await order.save();
                updatedCount++;
            }
        }

        console.log(`Updated ${updatedCount} orders with standardized hub names.`);
        process.exit();
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
};

updateOrders();
