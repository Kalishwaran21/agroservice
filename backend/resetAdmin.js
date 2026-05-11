const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');
const bcrypt = require('bcryptjs');

dotenv.config();

const resetAdmin = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('MongoDB Connected');

        const admin = await User.findOne({ email: 'admin@agro.com' });

        if (admin) {
            console.log('Admin found, resetting password...');
            admin.password = 'adminpassword123';
            admin.district = 'Admin HQ';
            await admin.save();
            console.log('Admin password reset to: adminpassword123');
        } else {
            console.log('Admin user not found!');
        }

        process.exit();
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
};

resetAdmin();
