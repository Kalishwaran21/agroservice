import React, { useEffect, useState } from 'react';
import { fetchMyOrders, fetchMachinery } from '../services/api';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
    ShoppingBag, 
    Truck, 
    CreditCard, 
    LayoutDashboard, 
    ChevronRight, 
    Package, 
    MapPin, 
    User as UserIcon,
    ArrowRight,
    Search,
    FileText,
    Tractor
} from 'lucide-react';
import { toast, Toaster } from 'react-hot-toast';
import MachineryCard from '../components/MachineryCard';

const ConsumerDashboard = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showOrders, setShowOrders] = useState(false);
    const [filterType, setFilterType] = useState('ALL');
    const [machinery, setMachinery] = useState([]);
    const navigate = useNavigate();

    const userInfo = JSON.parse(sessionStorage.getItem('userInfo'));

    useEffect(() => {
        const getOrders = async () => {
            try {
                const { data } = await fetchMyOrders();
                setOrders(Array.isArray(data) ? data : []);
                setLoading(false);
            } catch (error) {
                console.error("Failed to fetch orders", error);
                toast.error("Failed to load your orders");
                setLoading(false);
            }
        };

        const getMachinery = async () => {
            try {
                const { data } = await fetchMachinery({ owner: userInfo?._id });
                setMachinery(data || []);
            } catch (error) {
                console.error("Failed to fetch machinery", error);
            }
        };

        if (userInfo) {
            getOrders();
            getMachinery();
        } else {
            navigate('/login');
        }
    }, [userInfo, navigate]);

    const activeOrders = orders.filter(o => !['Delivered'].includes(o.logisticsStatus)).length;
    const totalSpent = orders.reduce((acc, order) => acc + (order.isPaid ? order.totalPrice : 0), 0);
    const displayedOrders = filterType === 'ACTIVE' ? orders.filter(o => !['Delivered'].includes(o.logisticsStatus)) : orders;

    const stats = [
        {
            title: "Total Orders",
            value: orders.length,
            icon: ShoppingBag,
            color: "text-blue-600",
            bg: "bg-blue-100",
            clickable: true,
            onClick: () => { setFilterType('ALL'); setShowOrders(true); }
        },
        {
            title: "Active Deliveries",
            value: activeOrders,
            icon: Truck,
            color: "text-orange-600",
            bg: "bg-orange-100",
            clickable: true,
            onClick: () => { setFilterType('ACTIVE'); setShowOrders(true); }
        },
        {
            title: "Total Spent",
            value: `₹${totalSpent.toFixed(2)}`,
            icon: CreditCard,
            color: "text-green-600",
            bg: "bg-green-100"
        },
        {
            title: "Machinery Rentals",
            value: machinery.length,
            icon: Tractor,
            color: "text-purple-600",
            bg: "bg-purple-100",
            clickable: true,
            onClick: () => { document.getElementById('machinery-section')?.scrollIntoView({ behavior: 'smooth' }) }
        }
    ];

    if (loading) return (
        <div className="flex justify-center items-center h-screen bg-gray-50">
            <motion.div 
                animate={{ rotate: 360 }}
                transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
                className="w-12 h-12 border-4 border-primary-500 border-t-transparent rounded-full"
            />
        </div>
    );

    return (
        <div className="min-h-screen bg-gray-50 pt-24 pb-12 px-4 sm:px-6 lg:px-8">
            <Toaster position="top-right" />
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-center justify-between mb-10 gap-4">
                    <div>
                        <h1 className="text-3xl font-extrabold text-gray-900 flex items-center">
                            <LayoutDashboard className="mr-3 text-primary-600" />
                            Welcome back, {userInfo?.name}!
                        </h1>
                        <p className="text-gray-500 mt-1 flex items-center">
                            <MapPin className="w-4 h-4 mr-1" /> {userInfo?.district}, {userInfo?.address}
                        </p>
                    </div>
                    <div className="flex gap-3">
                        <Link 
                            to="/products"
                            className="bg-primary-600 hover:bg-primary-700 text-white px-6 py-3 rounded-xl font-bold shadow-lg flex items-center transition transform hover:-translate-y-1"
                        >
                            <Search className="mr-2 w-5 h-5" /> Shop Now
                        </Link>
                    </div>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
                    {stats.map((stat, idx) => (
                        <motion.div
                            key={idx}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: idx * 0.1 }}
                            onClick={stat.onClick}
                            className={`bg-white p-6 rounded-3xl shadow-sm border border-gray-100 flex items-center ${stat.clickable ? 'cursor-pointer hover:shadow-lg transition-all duration-300' : ''}`}
                        >
                            <div className={`${stat.bg} p-4 rounded-2xl mr-4`}>
                                <stat.icon className={`w-8 h-8 ${stat.color}`} />
                            </div>
                            <div>
                                <p className="text-sm font-medium text-gray-400">{stat.title}</p>
                                <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                            </div>
                        </motion.div>
                    ))}
                </div>

                {showOrders && displayedOrders.length > 0 && (
                    <motion.div 
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden mb-10"
                    >
                        <div className="p-6 border-b border-gray-50 flex justify-between items-center">
                            <h2 className="text-xl font-bold text-gray-900">
                                {filterType === 'ACTIVE' ? 'Active Deliveries' : 'Your Orders'}
                            </h2>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Order</th>
                                        <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Total</th>
                                        <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Status</th>
                                        <th className="px-6 py-4 text-right text-xs font-bold text-gray-500 uppercase tracking-wider">Action</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {displayedOrders.map((order) => (
                                        <tr key={order._id} className="hover:bg-gray-50/50 transition duration-200">
                                            <td className="px-6 py-4">
                                                <div className="flex items-center">
                                                    <div className="bg-gray-100 p-2 rounded-lg mr-3">
                                                        <Package className="w-5 h-5 text-gray-400" />
                                                    </div>
                                                    <div>
                                                        <p className="font-bold text-gray-900">#{order._id.substring(order._id.length - 8).toUpperCase()}</p>
                                                        <p className="text-xs text-gray-400">{new Date(order.createdAt).toLocaleDateString()}</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className="font-bold text-gray-900">₹{order.totalPrice.toFixed(2)}</span>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                                                    order.logisticsStatus === 'Delivered' 
                                                    ? 'bg-green-100 text-green-700' 
                                                    : 'bg-primary-100 text-primary-700'
                                                }`}>
                                                    {order.logisticsStatus}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                <Link 
                                                    to={`/order/${order._id}`}
                                                    className="text-primary-600 hover:text-primary-700 p-2 hover:bg-primary-50 rounded-lg inline-block transition"
                                                >
                                                    <ArrowRight className="w-5 h-5" />
                                                </Link>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </motion.div>
                )}

                {/* Machinery Section */}
                <div id="machinery-section" className="mb-10">
                    <div className="flex justify-between items-center mb-6">
                        <h2 className="text-2xl font-bold text-gray-900">Your Machinery Rentals</h2>
                        <Link to="/add-machinery" className="text-primary-600 hover:text-primary-700 font-semibold flex items-center bg-white px-4 py-2 rounded-full shadow-sm border border-gray-100">
                            Add New <ChevronRight className="w-4 h-4 ml-1" />
                        </Link>
                    </div>
                    {machinery.length > 0 ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                            {machinery.map(item => (
                                <MachineryCard key={item._id} item={item} />
                            ))}
                        </div>
                    ) : (
                        <div className="bg-white p-8 rounded-3xl text-center shadow-sm border border-gray-100">
                           <Tractor className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                           <h3 className="text-lg font-bold text-gray-700 mb-2">No Machinery Listed</h3>
                           <p className="text-gray-500 mb-4">You haven't listed any machinery for rent yet.</p>
                           <Link to="/add-machinery" className="inline-block bg-primary-600 hover:bg-primary-700 text-white font-bold py-2 px-6 rounded-full transition shadow-md">
                               List Machinery Now
                           </Link>
                        </div>
                    )}
                </div>

            </div>
        </div>
    );
};

export default ConsumerDashboard;
