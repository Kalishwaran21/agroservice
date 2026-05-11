import React, { useContext, useState } from 'react';
import { CartContext } from '../context/CartContext';
import { Link, useNavigate } from 'react-router-dom';
import { FaTrash, FaArrowRight, FaCreditCard, FaLock, FaSeedling } from 'react-icons/fa';
import { motion } from 'framer-motion';
import { createOrder } from '../services/api';

const Cart = () => {
    const { cartItems, removeFromCart, clearCart } = useContext(CartContext);
    const navigate = useNavigate();

    // Calculate Total
    const totalPrice = cartItems.reduce((acc, item) => acc + item.price, 0);

    if (cartItems.length === 0) {
        return (
            <div className="min-h-[70vh] flex flex-col items-center justify-center text-center px-4">
                <div className="bg-green-50 p-6 rounded-full mb-6">
                    <FaSeedling className="text-4xl text-primary-500" />
                </div>
                <h2 className="text-3xl font-extrabold text-gray-900 mb-4">Your basket is empty</h2>
                <p className="text-gray-500 max-w-sm mb-8">Looks like you haven't added any fresh produce to your cart yet.</p>
                <Link to="/products" className="px-8 py-4 bg-primary-600 text-white font-bold rounded-xl shadow-lg hover:bg-primary-700 transition transform hover:-translate-y-1">
                    Start Shopping
                </Link>
            </div>
        );
    }

    return (
        <div className="bg-gray-50 min-h-screen py-12">
            <div className="container mx-auto px-6">
                <h1 className="text-3xl font-extrabold text-gray-900 mb-8">Shopping Cart ({cartItems.length})</h1>

                <div className="flex flex-col lg:flex-row gap-10">
                    {/* Cart Items */}
                    <div className="lg:w-2/3 space-y-6">
                        {cartItems.map((item, index) => (
                            <motion.div
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: index * 0.1 }}
                                key={index}
                                className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 flex items-center justify-between"
                            >
                                <div className="flex items-center space-x-4">
                                    <img src={item.image} alt={item.name} className="w-20 h-20 rounded-xl object-cover" />
                                    <div>
                                        <h3 className="font-bold text-gray-800 text-lg">{item.name}</h3>
                                        <p className="text-primary-600 font-bold">₹{item.price}</p>
                                    </div>
                                </div>
                                <button
                                    onClick={() => removeFromCart(item._id)}
                                    className="p-3 bg-red-50 text-red-500 rounded-xl hover:bg-red-100 transition"
                                >
                                    <FaTrash />
                                </button>
                            </motion.div>
                        ))}
                    </div>

                    {/* Checkout Summary */}
                    <div className="lg:w-1/3">
                        <div className="bg-white p-8 rounded-3xl shadow-xl border border-gray-100 sticky top-24">
                            <h2 className="text-2xl font-bold text-gray-900 mb-6">Order Summary</h2>

                            <div className="space-y-4 mb-8">
                                <div className="flex justify-between text-gray-600">
                                    <span>Subtotal</span>
                                    <span>₹{totalPrice.toFixed(2)}</span>
                                </div>
                                <div className="flex justify-between text-gray-600">
                                    <span>Shipping</span>
                                    <span className="text-primary-600 font-bold">Free</span>
                                </div>
                                <div className="border-t border-gray-100 pt-4 flex justify-between text-xl font-extrabold text-gray-900">
                                    <span>Total</span>
                                    <span>₹{totalPrice.toFixed(2)}</span>
                                </div>
                            </div>

                            {/* Inputs removed, moved to Order Page */}
                            <p className="text-sm text-gray-500 mb-6">Review your items and proceed to checkout to enter shipping details.</p>

                            <button
                                onClick={() => navigate('/order')}
                                className="w-full py-4 bg-gray-900 text-white font-bold rounded-xl shadow-lg hover:bg-primary-600 transition duration-300 flex items-center justify-center"
                            >
                                Proceed to Checkout <FaArrowRight className="ml-2" />
                            </button>

                            <div className="mt-4 text-center text-xs text-gray-400 flex items-center justify-center">
                                <FaLock className="mr-1" /> SSL Secured Transaction
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Cart;
