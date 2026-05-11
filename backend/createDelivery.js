const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');

dotenv.config();

const districts = [
    "Ariyalur", "Chengalpattu", "Chennai", "Coimbatore", "Cuddalore", "Dharmapuri", "Dindigul",
    "Erode", "Kallakurichi", "Kancheepuram", "Karur", "Krishnagiri", "Madurai", "Mayiladuthurai",
    "Nagapattinam", "Kanniyakumari", "Namakkal", "Perambalur", "Pudukkottai", "Ramanathapuram",
    "Ranipet", "Salem", "Sivagangai", "Tenkasi", "Thanjavur", "Theni", "Thiruvallur",
    "Thiruvarur", "Thoothukudi", "Trichirappalli", "Thirunelveli", "Tirupathur", "Tiruppur",
    "Tiruvannamalai", "The Nilgiris", "Vellore", "Viluppuram", "Virudhunagar"
];

const createDeliveryUsers = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('MongoDB Connected');

        for (const district of districts) {
            const email = `delivery.${district.toLowerCase().replace(/\s+/g, '')}@agro.com`;
            const name = `Head Delivery - ${district}`;
            const password = 'Password@123';
            const phone = '9876543210'; // Placeholder phone

            const userExists = await User.findOne({ email });

            if (userExists) {
                console.log(`User already exists: ${email}`);
                continue;
            }

            const user = await User.create({
                name,
                email,
                password,
                phone,
                address: district,
                district: district,
                role: 'delivery',
            });

            console.log(`Created: ${user.name} (${user.email})`);
        }

        console.log('All delivery accounts processing complete.');
        process.exit();
    } catch (error) {
        console.error(`Error: ${error.message}`);
        process.exit(1);
    }
};

createDeliveryUsers();
