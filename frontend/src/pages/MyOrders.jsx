import React, { useEffect, useState } from 'react';
import { fetchMyOrders } from '../services/api';
import { Link } from 'react-router-dom';
import { FaBoxOpen, FaShoppingBag } from 'react-icons/fa';

const MyOrders = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const getOrders = async () => {
            try {
                const { data } = await fetchMyOrders();
                setOrders(data);
            } catch (error) {
                console.error("Failed to fetch orders", error);
            } finally {
                setLoading(false);
            }
        };
        getOrders();
    }, []);

    if (loading) {
        return <div className="text-center py-20 text-xl font-bold text-gray-600">Loading your orders...</div>;
    }

    return (
        <div className="container mx-auto px-4 py-12 min-h-screen">
            <h1 className="text-3xl font-bold text-gray-900 mb-8 flex items-center">
                <FaShoppingBag className="mr-3 text-primary-600" /> My Orders
            </h1>

            {orders.length === 0 ? (
                <div className="text-center py-24 bg-white rounded-3xl border border-dashed border-gray-300">
                    <div className="text-gray-400 text-6xl mb-4">📦</div>
                    <h3 className="text-xl font-bold text-gray-800 mb-2">No orders yet</h3>
                    <p className="text-gray-500 mb-6">Looks like you haven't placed any orders yet.</p>
                    <Link to="/products" className="text-primary-600 font-bold hover:underline text-lg">
                        Start Shopping
                    </Link>
                </div>
            ) : (
                <div className="space-y-6">
                    {orders.map((order) => (
                        <div key={order._id} className="bg-white rounded-xl shadow-md overflow-hidden border border-gray-100 hover:shadow-lg transition">
                            <div className="bg-gray-50 px-6 py-4 border-b border-gray-100 flex flex-col md:flex-row justify-between md:items-center">
                                <div>
                                    <p className="text-xs text-gray-500 uppercase font-bold">Order ID</p>
                                    <p className="text-sm font-mono font-medium text-gray-800">{order._id}</p>
                                </div>
                                <div className="mt-2 md:mt-0">
                                    <p className="text-xs text-gray-500 uppercase font-bold">Date Placed</p>
                                    <p className="text-sm font-medium text-gray-800">{new Date(order.createdAt).toLocaleDateString()}</p>
                                </div>
                                <div className="mt-2 md:mt-0">
                                    <p className="text-xs text-gray-500 uppercase font-bold">Total Amount</p>
                                    <p className="text-lg font-bold text-primary-600">₹{order.totalPrice}</p>
                                </div>
                                <div className="mt-4 md:mt-0">
                                    <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide 
                                        ${order.deliveryStatus === 'Pending' ? 'bg-yellow-100 text-yellow-700' :
                                            order.deliveryStatus === 'Delivered' ? 'bg-green-100 text-green-700' :
                                                'bg-blue-100 text-blue-700'}`}>
                                        {order.deliveryStatus || 'Pending'}
                                    </span>
                                </div>
                            </div>

                            <div className="p-6">
                                <h4 className="text-sm font-bold text-gray-700 mb-3 border-b pb-2">Items</h4>
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                    {order.orderItems.map((item, index) => (
                                        <div key={index} className="flex items-center space-x-4 bg-gray-50 p-3 rounded-lg">
                                            <img
                                                src={item.image}
                                                alt={item.name}
                                                className="w-16 h-16 object-cover rounded-md border border-gray-200"
                                                onError={(e) => e.target.src = 'https://via.placeholder.com/60'}
                                            />
                                            <div>
                                                <p className="font-bold text-gray-800 text-sm">{item.name}</p>
                                                <p className="text-xs text-gray-500">Qty: {item.qty} x ₹{item.price}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                <div className="mt-6 pt-4 border-t border-gray-100 flex justify-between text-sm">
                                    <div>
                                        <span className="font-bold text-gray-700">Shipping to:</span> <span className="text-gray-600">{order.shippingAddress?.address}, {order.shippingAddress?.city}</span>
                                    </div>
                                    {order.deliveryStatus === 'Ready' && (
                                        <div className="text-blue-600 font-bold bg-blue-50 px-3 py-1 rounded">
                                            Pickup OTP: {order.pickupOtp}
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default MyOrders;
