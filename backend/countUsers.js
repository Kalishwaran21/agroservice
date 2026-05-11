const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');

dotenv.config();

const countUsers = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('MongoDB Connected');

        const count = await User.countDocuments();
        console.log('Total Users:', count);

        const dindigulUser = await User.findOne({ email: /dindigul/i });
        if (dindigulUser) {
            console.log('Dindigul User Found:', JSON.stringify(dindigulUser, null, 2));
        } else {
            console.log('Dindigul User NOT Found');
        }

        process.exit();
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
};

countUsers();
