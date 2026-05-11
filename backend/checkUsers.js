const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');

dotenv.config();

const checkUsers = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('MongoDB Connected');

        console.log('Querying users...');
        const users = await User.find({}, 'name email role district');
        console.log('Query finished.');
        console.log('All Users Count:', users.length);
        console.log('All Users:', JSON.stringify(users, null, 2));

        const admin = await User.findOne({ email: 'admin@agro.com' });
        if (admin) {
            console.log('Admin found:', admin);
            // Manually check password if needed, but hash makes it hard.
            // We can just reset it if needed.
        } else {
            console.log('Admin NOT found');
        }

        process.exit();
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
};

checkUsers();
