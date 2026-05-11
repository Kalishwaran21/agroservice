# APPENDIX I: CORE SOURCE AND REFERENCE

## A.1 FRONTEND: REACT ROUTER & UI ARCHITECTURE
File: `frontend/src/App.jsx`
```javascript
import React from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import { CartProvider } from './context/CartContext';
import { ChatProvider } from './context/ChatContext';

// Centralised routing with Role-based protection
const AnimatedRoutes = () => {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<ProtectedRoute publicPage={true} excludeRoles={['delivery', 'delivery-head']}><LandingPage /></ProtectedRoute>} />
        <Route path="/products" element={<ProtectedRoute excludeRoles={['delivery', 'delivery-head']}><ProductMarketplace /></ProtectedRoute>} />
        
        {/* Role Protected Routes */}
        <Route path="/admin" element={<ProtectedRoute role="admin"><AdminDashboard /></ProtectedRoute>} />
        <Route path="/dashboard" element={<ProtectedRoute role="farmer"><FarmerDashboard /></ProtectedRoute>} />
        <Route path="/consumer-dashboard" element={<ProtectedRoute role="buyer"><ConsumerDashboard /></ProtectedRoute>} />
        <Route path="/delivery/dashboard" element={<ProtectedRoute roles={['delivery', 'delivery-head']}><HeadDeliveryDashboard /></ProtectedRoute>} />
      </Routes>
    </AnimatePresence>
  );
};

function App() {
  return (
    <Router>
      <CartProvider>
        <ChatProvider>
          <Layout>
            <AnimatedRoutes />
          </Layout>
        </ChatProvider>
      </CartProvider>
    </Router>
  );
}

export default App;
```

## A.2 FRONTEND: FARM MAPPING (React / Vite)
File: `frontend/src/pages/FarmMap.jsx`
```javascript
import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Polygon, Marker, Popup } from 'react-leaflet';
import { fetchAllFields } from '../services/api';

const FarmMap = () => {
    const [fields, setFields] = useState([]);
    const position = [9.9252, 78.1198]; // Madurai Placeholder

    useEffect(() => {
        const loadFields = async () => {
            try {
                const { data } = await fetchAllFields();
                setFields(data);
            } catch (error) {
                console.error("Failed to load fields", error);
            }
        };
        loadFields();
    }, []);

    return (
        <div className="h-[calc(100vh-64px)] relative">
            <MapContainer center={position} zoom={13} style={{ height: '100%', width: '100%' }} zoomControl={false}>
                <TileLayer
                    url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
                    attribution='Tiles &copy; Esri'
                />
                
                {fields.map((field) => (
                    <Polygon
                        key={field._id}
                        positions={field.boundary}
                        pathOptions={{ color: 'white', fillColor: 'transparent', fillOpacity: 0.1 }}
                    />
                ))}
            </MapContainer>
        </div>
    );
};

export default FarmMap;
```

## A.3 FRONTEND: API CALL COMMUNICATION (Axios)
File: `frontend/src/services/api.js`
```javascript
import axios from 'axios';

export const fetchAllFields = async () => {
    const config = {
        headers: {
            Authorization: `Bearer ${localStorage.getItem('userInfo') ? JSON.parse(localStorage.getItem('userInfo')).token : ''}`,
        },
    };
    return await axios.get('/api/fields', config);
};
```

---

## A.4 BACKEND: EXPRESS SERVER CONFIGURATION
File: `backend/server.js`
```javascript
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

// Routes Overview
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/products', require('./routes/productRoutes'));
app.use('/api/orders', require('./routes/orderRoutes'));
app.use('/api/users', require('./routes/userRoutes'));
app.use('/api/delivery-partners', require('./routes/deliveryPartnerRoutes'));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
```

## A.5 BACKEND: USER AUTHENTICATION MODULE
File: `backend/middleware/authMiddleware.js`
```javascript
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const protect = async (req, res, next) => {
    let token = req.headers.authorization;

    if (token && token.startsWith('Bearer')) {
        try {
            token = token.split(' ')[1];
            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            req.user = await User.findById(decoded.id).select('-password');

            if (!req.user) {
                return res.status(401).json({ message: 'Not authorized, user not found' });
            }

            next();
        } catch (error) {
            return res.status(401).json({ message: 'Not authorized, token failed' });
        }
    } else {
        return res.status(401).json({ message: 'Not authorized, no token' });
    }
};

module.exports = { protect };
```

## A.6 BACKEND: ORDER & LOGISTICS MODULE (State Machine Algorithm)
File: `backend/controllers/orderController.js`
```javascript
const markOutForDelivery = async (req, res) => {
    try {
        const order = await Order.findById(req.params.id).populate('buyer', 'name email');

        if (!order) return res.status(404).json({ message: 'Order not found' });

        if (order.logisticsStatus !== 'AtDestHub') {
            return res.status(400).json({ message: 'Order must be at destination hub before going out for delivery' });
        }

        order.deliveryStatus = 'Out for Delivery';
        order.logisticsStatus = 'OutForDelivery';
        order.outForDeliveryAt = Date.now();

        // Generate Delivery OTP for buyer
        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        order.deliveryOtp = otp;

        await order.save();
        res.json(order);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
```

---

## A.7 DATABASE: MONGODB SCHEMAS (Mongoose)

### A.7.1 User Schema (Roles & Profiles)
File: `backend/models/User.js`
```javascript
const mongoose = require('mongoose');

const userSchema = mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    role: {
        type: String,
        enum: ['farmer', 'buyer', 'admin', 'delivery', 'delivery-head'],
        default: 'buyer'
    },
    phone: { type: String, required: true },
    address: { type: String, required: true },
    district: { type: String, required: true }
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);
```

### A.7.2 Logistics & Order Tracking Schema
File: `backend/models/Order.js`
```javascript
const mongoose = require('mongoose');

const orderSchema = mongoose.Schema({
    buyer: { type: mongoose.Schema.Types.ObjectId, required: true, ref: 'User' },
    logisticsStatus: {
        type: String,
        enum: [
            'Pending',           // Order created
            'ReadyForPickup',    // Farmer marked ready
            'AssignedToPickup',  // Assigned to pickup
            'PickedUp',          // Collected from farmer
            'AtSourceHub',       // Arrived at farmer's district hub
            'InTransit',         // Moving between hubs
            'AtDestHub',         // Arrived at buyer's district hub
            'OutForDelivery',    // Out to buyer
            'Delivered'          // Final confirmed delivery
        ],
        default: 'Pending'
    },
    sourceHub: { type: String }, // Auto-assigned: District of farmer
    destHub: { type: String },   // Auto-assigned: District of buyer
    pickupOtp: { type: String },
    deliveryOtp: { type: String }
}, { timestamps: true });

module.exports = mongoose.model('Order', orderSchema);
```
