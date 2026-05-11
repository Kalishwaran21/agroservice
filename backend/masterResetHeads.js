const mongoose = require('mongoose');
const User = require('./models/User');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');

dotenv.config();

const cleanupHeads = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('MongoDB Connected');

        // 1. Delete problematic duplicates
        // Delete head.chennai@agro.com (it has incorrect district 'Dindigul' and we have delivery.chennai@agro.com)
        await User.deleteOne({ email: 'head.chennai@agro.com' });
        console.log('Deleted head.chennai@agro.com');

        // 2. Standardize all "Head" accounts
        const users = await User.find({ 
            $or: [
                { name: /Head/i },
                { email: /delivery\..*@agro\.com/i }
            ]
        });

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash('adminpassword123', salt);

        for (const user of users) {
            console.log(`Processing: ${user.email}`);
            
            // Extract district from name if possible (e.g., "Head Delivery - Chennai" -> "Chennai")
            let district = user.district;
            if (user.name.includes('-')) {
                district = user.name.split('-')[1].trim();
            }

            user.role = 'delivery-head';
            user.password = hashedPassword;
            user.district = district;
            
            // Save bypassing validation if needed (since some might lack phone/address)
            await User.updateOne(
                { _id: user._id },
                { $set: { role: 'delivery-head', password: hashedPassword, district: district } }
            );
            console.log(`Updated ${user.email}: Role=${user.role}, District=${user.district}`);
        }

        console.log('District Head Account Master Reset Complete!');
        process.exit();
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
};

cleanupHeads();
