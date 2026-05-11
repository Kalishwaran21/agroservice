import React from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import Layout from './components/Layout';
import LandingPage from './pages/LandingPage';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import FarmerDashboard from './pages/FarmerDashboard';
import AddProduct from './pages/AddProduct';
import ProductMarketplace from './pages/ProductMarketplace';
import ProductDetails from './pages/ProductDetails';
import Cart from './pages/Cart';
import Weather from './pages/Weather';
import FarmMap from './pages/FarmMap';
import Schemes from './pages/Schemes';
import AdminDashboard from './pages/AdminDashboard';
import ProtectedRoute from './components/ProtectedRoute';
import { CartProvider } from './context/CartContext';
import { ChatProvider } from './context/ChatContext';
import AnimatedBackground from './components/AnimatedBackground';
import OrderPage from './pages/OrderPage';
import MachineryRentals from './pages/MachineryRentals';
import AddMachinery from './pages/AddMachinery';
import HeadDeliveryDashboard from './pages/HeadDeliveryDashboard';
import MyOrders from './pages/MyOrders';
import ConsumerDashboard from './pages/ConsumerDashboard';
import ScrollToTop from './components/ScrollToTop';

// Create a wrapper component to use useLocation hook
const AnimatedRoutes = () => {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<ProtectedRoute publicPage={true} excludeRoles={['delivery', 'delivery-head']}><LandingPage /></ProtectedRoute>} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/products" element={<ProtectedRoute excludeRoles={['delivery', 'delivery-head']}><ProductMarketplace /></ProtectedRoute>} />
        <Route path="/products/:id" element={<ProtectedRoute excludeRoles={['delivery', 'delivery-head']}><ProductDetails /></ProtectedRoute>} />
        <Route path="/weather" element={<ProtectedRoute excludeRoles={['delivery', 'delivery-head']}><Weather /></ProtectedRoute>} />
        <Route path="/map" element={<ProtectedRoute excludeRoles={['delivery', 'delivery-head']}><FarmMap /></ProtectedRoute>} />
        <Route path="/schemes" element={<ProtectedRoute excludeRoles={['delivery', 'delivery-head']}><Schemes /></ProtectedRoute>} />
        <Route path="/machinery-rentals" element={<ProtectedRoute excludeRoles={['delivery', 'delivery-head']}><MachineryRentals /></ProtectedRoute>} />
        <Route path="/add-machinery" element={<ProtectedRoute excludeRoles={['delivery', 'delivery-head']}><AddMachinery /></ProtectedRoute>} />
        <Route
          path="/admin"
          element={
            <ProtectedRoute role="admin">
              <AdminDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute role="farmer">
              <FarmerDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/delivery/dashboard"
          element={
            <ProtectedRoute roles={['delivery', 'delivery-head']}>
              <HeadDeliveryDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/add-product"
          element={
            <ProtectedRoute role="farmer">
              <AddProduct />
            </ProtectedRoute>
          }
        />
        <Route
          path="/cart"
          element={
            <ProtectedRoute excludeRoles={['delivery', 'delivery-head']}>
              <Cart />
            </ProtectedRoute>
          }
        />
        <Route
          path="/order"
          element={
            <ProtectedRoute excludeRoles={['delivery', 'delivery-head']}>
              <OrderPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/my-orders"
          element={
            <ProtectedRoute excludeRoles={['delivery', 'delivery-head']}>
              <MyOrders />
            </ProtectedRoute>
          }
        />
        <Route
          path="/consumer-dashboard"
          element={
            <ProtectedRoute role="buyer">
              <ConsumerDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/order/:id"
          element={
            <ProtectedRoute excludeRoles={['delivery', 'delivery-head']}>
              <MyOrders />
            </ProtectedRoute>
          }
        />
      </Routes>
    </AnimatePresence>
  );
};

function App() {
  return (
    <Router>
      <ScrollToTop />
      <CartProvider>
        <AnimatedBackground />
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
