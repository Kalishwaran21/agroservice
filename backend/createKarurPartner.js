const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');
const DeliveryPartner = require('./models/DeliveryPartner');

dotenv.config();

const createKarurPartner = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('MongoDB Connected');

        // ─── Step 1: Ensure Karur Head Admin exists ───────────────────
        const headEmail = 'delivery.karur@agro.com';
        let headAdmin = await User.findOne({ email: headEmail });

        if (!headAdmin) {
            headAdmin = await User.create({
                name: 'Head Delivery - Karur',
                email: headEmail,
                password: 'Password@123',
                role: 'delivery-head',
                phone: '9876543210',
                address: 'Karur',
                district: 'Karur'
            });
            console.log('✅ Created Karur Head Admin:');
            console.log(`   Email    : ${headEmail}`);
            console.log(`   Password : Password@123`);
        } else {
            console.log('ℹ️  Karur Head Admin already exists:', headEmail);
        }

        // ─── Step 2: Create Karur Delivery Partner ────────────────────
        const partnerEmail = 'partner.karur@agro.com';
        const passwordPin  = '12345678';

        const partnerExists = await DeliveryPartner.findOne({ email: partnerEmail });
        const userExists    = await User.findOne({ email: partnerEmail });

        if (partnerExists || userExists) {
            console.log('ℹ️  Karur delivery partner already exists:', partnerEmail);
            process.exit();
        }

        // Create login User for the partner
        const partnerUser = await User.create({
            name: 'Karur Delivery Partner',
            email: partnerEmail,
            password: passwordPin,
            role: 'delivery',
            phone: '9988776655',
            address: 'Karur',
            district: 'Karur'
        });

        // Create DeliveryPartner record
        const partner = await DeliveryPartner.create({
            name: 'Karur Delivery Partner',
            email: partnerEmail,
            phone: '9988776655',
            vehicleType: 'Bike',
            vehicleNumber: 'TN38AB1234',
            licenseNumber: 'TN-3820250001',
            district: 'Karur',
            assignedBy: headAdmin._id,
            passwordPin: passwordPin,
            userId: partnerUser._id,
            status: 'Active'
        });

        console.log('\n✅ Karur Delivery Partner Created!');
        console.log('─────────────────────────────────');
        console.log(`   Name     : ${partner.name}`);
        console.log(`   Email    : ${partnerEmail}`);
        console.log(`   Password : ${passwordPin}`);
        console.log(`   District : ${partner.district}`);
        console.log(`   Vehicle  : ${partner.vehicleType} · ${partner.vehicleNumber}`);
        console.log('─────────────────────────────────');

        process.exit();
    } catch (error) {
        console.error('Error:', error.message);
        process.exit(1);
    }
};

createKarurPartner();
