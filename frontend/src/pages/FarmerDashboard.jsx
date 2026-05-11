import React, { useEffect, useState } from 'react';
import { fetchProducts, deleteProduct, fetchMyOrders, fetchMachinery, deleteMachinery, fetchFarmerOrders, markOrderReady } from '../services/api';
import { Link } from 'react-router-dom';
import { FaPlus, FaTrash, FaEdit, FaBoxOpen, FaTractor, FaClipboardList } from 'react-icons/fa';
import MachineryCard from '../components/MachineryCard';

const FarmerDashboard = () => {
    const [products, setProducts] = useState([]);
    const [orders, setOrders] = useState([]);
    const [showOrders, setShowOrders] = useState(false);
    const [incomingOrders, setIncomingOrders] = useState([]);
    const [showIncoming, setShowIncoming] = useState(false);
    const [machinery, setMachinery] = useState([]);
    const [showProducts, setShowProducts] = useState(false);
    const [showMachinery, setShowMachinery] = useState(false);

    const user = JSON.parse(sessionStorage.getItem('userInfo'));

    useEffect(() => {
        const getProducts = async () => {
            try {
                const { data } = await fetchProducts();
                // Filter products by current farmer
                const myProducts = data.filter(p => p.farmer === user._id || (p.farmer._id && p.farmer._id === user._id));
                setProducts(myProducts);
            } catch (error) {
                console.error(error);
            }
        };

        const getOrders = async () => {
            try {
                // My Orders (as Buyer)
                const { data } = await fetchMyOrders();
                setOrders(data);

                // Incoming Orders (as Seller)
                const { data: incoming } = await fetchFarmerOrders();
                setIncomingOrders(incoming);
            } catch (error) {
                console.error("Failed to fetch orders", error);
            }
        };

        const getMachinery = async () => {
            try {
                // Fetch machinery for this user
                const { data } = await fetchMachinery({ owner: user._id });
                setMachinery(data);
            } catch (error) {
                console.error("Failed to fetch machinery", error);
            }
        };

        getProducts();
        getOrders();
        getMachinery();
    }, [user._id]);

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this product?')) {
            try {
                await deleteProduct(id);
                setProducts(products.filter(p => p._id !== id));
            } catch (error) {
                console.error(error);
                alert('Failed to delete product');
            }
        }
    };

    const handleMarkReady = async (id) => {
        try {
            const { data } = await markOrderReady(id);
            // Update local state
            setIncomingOrders(incomingOrders.map(order => order._id === id ? { ...order, deliveryStatus: 'Ready', readyAt: Date.now() } : order));
            alert(`Order marked as Ready! Pickup OTP generated: ${data.pickupOtp}`);
        } catch (error) {
            console.error(error);
            alert('Failed to update order status');
        }
    };

    const handleDeleteMachinery = async (id) => {
        if (window.confirm('Are you sure you want to delete this machinery?')) {
            try {
                await deleteMachinery(id);
                setMachinery(machinery.filter(m => m._id !== id));
            } catch (error) {
                console.error(error);
                alert('Failed to delete machinery');
            }
        }
    };

    return (
        <div className="container mx-auto px-4 space-y-8 mb-32 mt-8">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold text-gray-800">Farmer Dashboard</h1>
                <Link to="/add-product" className="bg-primary-600 hover:bg-primary-700 text-white px-6 py-3 rounded-full font-bold shadow-lg flex items-center transition duration-300">
                    <FaPlus className="mr-2" /> Add New Product
                </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard
                    title="Total Products"
                    value={products.length}
                    icon={<FaBoxOpen />}
                    color="bg-blue-100 text-blue-600"
                    onClick={() => { setShowProducts(!showProducts); setShowOrders(false); setShowMachinery(false); setShowIncoming(false); }}
                    active={showProducts}
                />
                <StatCard
                    title="Total Orders"
                    value={orders.length}
                    icon={<FaBoxOpen />}
                    color="bg-green-100 text-green-600"
                    onClick={() => { setShowOrders(!showOrders); setShowProducts(false); setShowMachinery(false); setShowIncoming(false); }}
                    active={showOrders}
                />
                <StatCard
                    title="Incoming Orders"
                    value={incomingOrders.length}
                    icon={<FaClipboardList />}
                    color="bg-purple-100 text-purple-600"
                    onClick={() => { setShowIncoming(!showIncoming); setShowProducts(false); setShowOrders(false); setShowMachinery(false); }}
                    active={showIncoming}
                />
                <StatCard
                    title="Total Machinery"
                    value={machinery.length}
                    icon={<FaTractor />}
                    color="bg-orange-100 text-orange-600"
                    onClick={() => { document.getElementById('machinery-section')?.scrollIntoView({ behavior: 'smooth' }) }}
                    active={false}
                />
            </div>

            {showProducts && (
                <div className="bg-white rounded-xl shadow-md overflow-hidden">
                    <div className="px-6 py-4 border-b border-gray-100">
                        <h2 className="text-xl font-bold text-gray-800">My Inventory</h2>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="bg-gray-50 text-gray-600 uppercase text-xs font-semibold">
                                <tr>
                                    <th className="px-6 py-3">Product</th>
                                    <th className="px-6 py-3">Category</th>
                                    <th className="px-6 py-3">Price</th>
                                    <th className="px-6 py-3">Stock</th>
                                    <th className="px-6 py-3 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {products.length === 0 ? (
                                    <tr>
                                        <td colSpan="5" className="px-6 py-8 text-center text-gray-500">No products found. Start adding some!</td>
                                    </tr>
                                ) : (
                                    products.map((product) => (
                                        <tr key={product._id} className="hover:bg-gray-50 transition duration-150">
                                            <td className="px-6 py-4 font-medium text-gray-900 flex items-center">
                                                <img src={product.image} alt={product.name} className="h-10 w-10 rounded-full object-cover mr-3 bg-gray-200" onError={(e) => e.target.src = 'https://via.placeholder.com/40'} />
                                                {product.name}
                                            </td>
                                            <td className="px-6 py-4 text-gray-600">{product.category}</td>
                                            <td className="px-6 py-4 text-gray-900 font-semibold">₹{product.price}/{product.unit}</td>
                                            <td className="px-6 py-4">
                                                <span className={`px-2 py-1 rounded-full text-xs font-semibold ${product.quantity > 0 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                                    {product.quantity > 0 ? `${product.quantity} ${product.unit}` : 'Out of Stock'}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 text-right space-x-2">
                                                <button onClick={() => handleDelete(product._id)} className="text-red-500 hover:text-red-700 transition duration-200"><FaTrash /></button>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {showOrders && (
                <div className="bg-white rounded-xl shadow-md overflow-hidden">
                    <div className="px-6 py-4 border-b border-gray-100">
                        <h2 className="text-xl font-bold text-gray-800">My Orders</h2>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="bg-gray-50 text-gray-600 uppercase text-xs font-semibold">
                                <tr>
                                    <th className="px-6 py-3">Order ID</th>
                                    <th className="px-6 py-3">Date</th>
                                    <th className="px-6 py-3">Total</th>
                                    <th className="px-6 py-3">Status</th>
                                    <th className="px-6 py-3">Items</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {orders.length === 0 ? (
                                    <tr>
                                        <td colSpan="5" className="px-6 py-8 text-center text-gray-500">No orders found.</td>
                                    </tr>
                                ) : (
                                    orders.map((order) => (
                                        <tr key={order._id} className="hover:bg-gray-50 transition duration-150">
                                            <td className="px-6 py-4 text-xs font-mono text-gray-500">{order._id}</td>
                                            <td className="px-6 py-4 text-sm text-gray-700">{new Date(order.createdAt).toLocaleDateString()}</td>
                                            <td className="px-6 py-4 font-bold text-gray-900">₹{order.totalPrice}</td>
                                            <td className="px-6 py-4">
                                                <span className={`px-2 py-1 rounded-full text-xs font-semibold ${order.isPaid ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                                                    {order.isPaid ? 'Paid' : 'Pending'}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 text-sm text-gray-600">
                                                {order.orderItems.length} items
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {showIncoming && (
                <div className="bg-white rounded-xl shadow-md overflow-hidden">
                    <div className="px-6 py-4 border-b border-gray-100 bg-purple-50">
                        <h2 className="text-xl font-bold text-gray-800">Incoming Orders (To Sell)</h2>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="bg-gray-50 text-gray-600 uppercase text-xs font-semibold">
                                <tr>
                                    <th className="px-6 py-3">Order ID</th>
                                    <th className="px-6 py-3">Buyer</th>
                                    <th className="px-6 py-3">Items</th>
                                    <th className="px-6 py-3">Status</th>
                                    <th className="px-6 py-3 text-right">Action</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {incomingOrders.length === 0 ? (
                                    <tr>
                                        <td colSpan="5" className="px-6 py-8 text-center text-gray-500">No incoming orders.</td>
                                    </tr>
                                ) : (
                                    incomingOrders.map((order) => (
                                        <tr key={order._id} className="hover:bg-gray-50 transition duration-150">
                                            <td className="px-6 py-4 text-xs font-mono text-gray-500">{order._id.substring(0, 10)}...</td>
                                            <td className="px-6 py-4 text-gray-700">
                                                <p className="font-medium">{order.buyer?.name || 'Unknown'}</p>
                                                <p className="text-xs text-gray-500">{order.shippingAddress?.address}, {order.shippingAddress?.city}</p>
                                            </td>
                                            <td className="px-6 py-4">
                                                {order.orderItems.map(item => (
                                                    <div key={item._id} className="text-xs text-gray-600">
                                                        {item.qty} x {item.name}
                                                    </div>
                                                ))}
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex flex-col gap-1">
                                                    <span className={`px-2 py-1 rounded-full text-xs font-semibold w-fit
                                                        ${order.deliveryStatus === 'Pending' ? 'bg-yellow-100 text-yellow-700' :
                                                            order.deliveryStatus === 'Ready' ? 'bg-blue-100 text-blue-700' :
                                                                order.deliveryStatus === 'Delivered' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'}`}>
                                                        {order.deliveryStatus}
                                                    </span>
                                                    {order.logisticsStatus && order.logisticsStatus !== order.deliveryStatus && (
                                                        <span className="text-xs text-gray-400 italic">{order.logisticsStatus.replace(/([A-Z])/g, ' $1').trim()}</span>
                                                    )}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                {order.deliveryStatus === 'Pending' && (
                                                    <button
                                                        onClick={() => handleMarkReady(order._id)}
                                                        className="bg-primary-600 hover:bg-primary-700 text-white text-xs px-3 py-1 rounded shadow transition"
                                                    >
                                                        Mark Ready
                                                    </button>
                                                )}
                                                {order.deliveryStatus === 'Ready' && (
                                                    <div className="flex flex-col items-end gap-1">
                                                        <span className="text-xs text-blue-500 font-medium">Waiting for Pickup</span>
                                                        {order.pickupOtp && (
                                                            <span className="text-xs bg-yellow-100 text-yellow-800 border border-yellow-300 px-2 py-1 rounded-lg font-mono font-bold tracking-widest">
                                                                OTP: {order.pickupOtp}
                                                            </span>
                                                        )}
                                                    </div>
                                                )}
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* Permanent Machinery Rentals Grid */}
            <div id="machinery-section" className="mb-10 pt-4 border-t border-gray-100">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-2xl font-bold text-gray-900">My Machinery Rentals</h2>
                    <Link to="/add-machinery" className="text-primary-600 hover:text-primary-700 font-semibold flex items-center bg-white px-4 py-2 rounded-full shadow-sm border border-gray-100">
                        <FaPlus className="mr-2" /> Add New
                    </Link>
                </div>
                {machinery.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                        {machinery.map((item) => (
                            <div key={item._id} className="relative group">
                                <MachineryCard item={item} />
                                <button 
                                    onClick={() => handleDeleteMachinery(item._id)} 
                                    className="absolute top-2 right-2 bg-white/90 p-2.5 rounded-full text-red-500 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-50 shadow-md z-10"
                                    title="Delete Machinery"
                                >
                                    <FaTrash />
                                </button>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="bg-white p-8 rounded-3xl text-center shadow-sm border border-gray-100">
                        <FaTractor className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                        <h3 className="text-lg font-bold text-gray-700 mb-2">No Machinery Listed</h3>
                        <p className="text-gray-500 mb-4">You haven't listed any machinery for rent yet.</p>
                        <Link to="/add-machinery" className="inline-block bg-primary-600 hover:bg-primary-700 text-white font-bold py-2 px-6 rounded-full transition shadow-md">
                            List Machinery Now
                        </Link>
                    </div>
                )}
            </div>
        </div>
    );
};

const StatCard = ({ title, value, icon, color, onClick, active }) => (
    <div
        className={`bg-white p-6 rounded-xl shadow-md border border-gray-100 flex items-center cursor-pointer transition-all hover:shadow-lg ${active ? 'ring-2 ring-primary-500 transform scale-105' : ''}`}
        onClick={onClick}
    >
        <div className={`p-4 rounded-full mr-4 ${color} bg-opacity-20`}>
            <span className="text-2xl">{icon}</span>
        </div>
        <div>
            <p className="text-sm text-gray-500 font-medium">{title}</p>
            <p className="text-2xl font-bold text-gray-800">{value}</p>
            <p className="text-xs text-primary-500 font-semibold mt-1 opacity-0 hover:opacity-100 transition-opacity">Click to view</p>
        </div>
    </div>
);

export default FarmerDashboard;
