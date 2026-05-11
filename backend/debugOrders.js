const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Order = require('./models/Order');
const User = require('./models/User');

dotenv.config();

const debugOrders = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('MongoDB Connected');

        // Check for ANY orders that are ReadyForPickup
        const orders = await Order.find({ logisticsStatus: 'ReadyForPickup' }).populate('buyer orderItems.farmer');
        console.log(`\nFound ${orders.length} orders with ReadyForPickup status.`);
        
        orders.forEach((o, i) => {
            console.log(`\n--- Order ${i+1} ---`);
            console.log(`_id: ${o._id}`);
            console.log(`sourceHub: "${o.sourceHub}"`);
            console.log(`destHub: "${o.destHub}"`);
            console.log(`logisticsStatus: "${o.logisticsStatus}"`);
            if (o.orderItems && o.orderItems.length > 0 && o.orderItems[0].farmer) {
                const f = o.orderItems[0].farmer;
                console.log(`Farmer name: ${f.name}, district: "${f.district}", address: "${f.address}"`);
            }
        });

        // Also let's check what a typical Dindigul head delivery user looks like
        const head = await User.findOne({ email: 'delivery.dindigul@agro.com' });
        console.log(`\n--- Dindigul Head User ---`);
        if (head) {
            console.log(`role: ${head.role}, district: "${head.district}", address: "${head.address}"`);
        } else {
            console.log('Not found');
        }

        process.exit();
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
};

debugOrders();
