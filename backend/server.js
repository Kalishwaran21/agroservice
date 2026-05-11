const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const connectDB = require('./config/db');

dotenv.config();

const app = express();

// Middleware
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));
app.use(cors());

// Database Connection
connectDB();

// Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/products', require('./routes/productRoutes'));
app.use('/api/orders', require('./routes/orderRoutes'));
app.use('/api/ai', require('./routes/aiRoutes'));
app.use('/api/fields', require('./routes/fieldRoutes'));
app.use('/api/schemes', require('./routes/schemeRoutes'));
app.use('/api/users', require('./routes/userRoutes'));
app.use('/api/machinery', require('./routes/machineryRoutes'));
app.use('/api/delivery-partners', require('./routes/deliveryPartnerRoutes'));



app.get('/', (req, res) => {
    res.send('Agri-services API is running...');
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
