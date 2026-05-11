const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Order = require('./models/Order');

dotenv.config();

const checkDindigulOrders = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('MongoDB Connected');

        const district = 'Dindigul';
        const orders = await Order.find({
            $or: [
                { sourceHub: district },
                { destHub: district }
            ]
        });

        console.log(`Orders for ${district}:`, orders.length);
        orders.forEach(o => {
            console.log(`Order ID: ${o._id}, Source: ${o.sourceHub}, Dest: ${o.destHub}, Status: ${o.logisticsStatus}`);
        });

        process.exit();
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
};

checkDindigulOrders();
