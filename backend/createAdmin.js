const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');

dotenv.config();

const createAdmin = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('MongoDB Connected');

        const adminExists = await User.findOne({ email: 'admin@agro.com' });

        if (adminExists) {
            console.log('Admin user already exists');
            console.log('Email: admin@agro.com');
            process.exit();
        }

        // Create Admin User
        // Note: Password will be hashed by the pre-save hook in User model
        const user = await User.create({
            name: 'Admin User',
            email: 'admin@agro.com',
            password: 'adminpassword123',
            role: 'admin',
            phone: '0000000000',
            address: 'Admin HQ',
            district: 'Admin HQ'
        });

        console.log('Admin user created successfully');
        console.log('Email: admin@agro.com');
        console.log('Password: adminpassword123');

        process.exit();
    } catch (error) {
        console.error('Error creating admin:', error);
        process.exit(1);
    }
};

createAdmin();
