import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { FaCloudSun, FaRobot, FaTractor, FaLeaf, FaArrowRight, FaSeedling, FaStore } from 'react-icons/fa';
import { useChat } from '../context/ChatContext';
import { fetchMachinery } from '../services/api';

const LandingPage = () => {
    const navigate = useNavigate();
    const { openChat } = useChat();
    const [machinery, setMachinery] = useState([]);

    useEffect(() => {
        const loadMachinery = async () => {
            try {
                const { data } = await fetchMachinery();
                setMachinery(data);
            } catch (error) {
                console.error("Failed to load machinery", error);
            }
        };
        loadMachinery();
    }, []);

    // Animation variants
    const fadeInUp = {
        hidden: { opacity: 0, y: 30 },
        visible: { opacity: 1, y: 0, transition: { duration: 0.6 } }
    };

    return (
        <div className="flex flex-col space-y-16 bg-gray-50 pb-20">
            {/* Hero Section */}
            <section className="relative bg-gradient-to-br from-gray-100 to-white overflow-hidden">
                <div className="container mx-auto px-2 py-20 md:py-32 flex flex-col-reverse md:flex-row items-center">
                    <div className="md:w-1/2 space-y-8 z-10 text-center md:text-left">
                        <motion.div
                            initial="hidden"
                            animate="visible"
                            variants={fadeInUp}
                        >
                            <div className="flex items-center cursor-pointer" onClick={() => navigate('/')}>
                        <FaLeaf className="text-primary-600 text-2xl mr-1.5" />
                        <div className="flex flex-col">
                            <span className="font-bold text-lg text-gray-800 leading-none">AGRO SERVICES</span>
                        </div>
                    </div>
                            <h1 className="text-5xl md:text-7xl font-extrabold text-gray-900 leading-tight">
                                Empowering Farmers <br />
                                with <span className="text-primary-600">Technology</span>
                            </h1>
                            <p className="text-xl text-gray-600 max-w-lg mx-auto md:mx-0 mt-6">
                                Connect directly with buyers, access AI farming tools, and get real-time weather updates to maximize your yield.
                            </p>
                        </motion.div>

                        <motion.div
                            initial="hidden"
                            animate="visible"
                            variants={fadeInUp}
                            className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-4 justify-center md:justify-start"
                        >
                            <Link to="/products" className="px-10 py-4 bg-primary-700 text-white font-bold rounded-xl shadow-lg hover:bg-primary-800 transform hover:-translate-y-1 transition duration-300">
                                Shop Now
                            </Link>
                            <Link to="/register" className="px-10 py-4 bg-secondary-500 text-white font-bold rounded-xl shadow-lg hover:bg-secondary-600 transform hover:-translate-y-1 transition duration-300">
                                Join Now
                            </Link>
                        </motion.div>
                    </div>

                    <motion.div
                        initial={{ opacity: 0, x: 50 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.8 }}
                        className="md:w-1/2 relative mb-12 md:mb-0"
                    >
                        {/* Circle Background */}
                        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-primary-100 rounded-full blur-3xl opacity-50 -z-10"></div>
                        <img
                            src="/land.jpeg"
                            alt="AGRO SERVICES - Smart Farming"
                            className="rounded-3xl shadow-2xl object-cover h-[500px] w-full z-10 relative border-4 border-white"
                        />
                    </motion.div>
                </div>
            </section>

            {/* Feature Cards Grid - mimicking the reference image tiles */}
            <section className="container mx-auto px-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">

                    {/* Agri E-Shop Card */}
                    <motion.div
                        whileHover={{ y: -10 }}
                        onClick={() => navigate('/products')}
                        className="bg-white rounded-3xl shadow-xl overflow-hidden border border-gray-100 flex flex-col cursor-pointer transition-all hover:shadow-2xl"
                    >
                        <div className="bg-primary-700 p-4 text-center">
                            <h3 className="text-white font-bold text-xl flex items-center justify-center"><FaStore className="mr-2" /> Agri E-Shop</h3>
                        </div>
                        <div className="p-6 flex-grow ">
                            <div className="grid grid-cols-2 gap-4 mb-6">
                                <div className="bg-gray-50 rounded-xl p-2 text-center">
                                    <img src="https://images.unsplash.com/photo-1592419073043-bb909e7f805a?w=400&auto=format&fit=crop&q=60" className="rounded-lg mb-2 h-24 w-full object-cover" />
                                    <p className="text-xs font-bold text-gray-800">Hybrid Seeds</p>
                                    <p className="text-primary-600 font-bold text-xs">₹120</p>
                                </div>
                                <div className="bg-gray-50 rounded-xl p-2 text-center">
                                    <img src="https://images.unsplash.com/photo-1592187270271-9a4b84faa228?w=400&auto=format&fit=crop&q=60" className="rounded-lg mb-2 h-24 w-full object-cover" />
                                    <p className="text-xs font-bold text-gray-800">Fertilizer</p>
                                    <p className="text-primary-600 font-bold text-xs">₹450</p>
                                </div>
                            </div>
                            <Link to="/products" className="w-full block text-center bg-primary-700 text-white py-3 rounded-xl font-bold hover:bg-primary-800 transition">
                                Go to Shop
                            </Link>
                        </div>
                    </motion.div>

                    {/* AI Assistant Card */}
                    <motion.div
                        whileHover={{ y: -10 }}
                        onClick={openChat}
                        className="bg-white rounded-3xl shadow-xl overflow-hidden border border-gray-100 flex flex-col cursor-pointer transition-all hover:shadow-2xl"
                    >
                        <div className="bg-primary-700 p-4 text-center">
                            <h3 className="text-white font-bold text-xl flex items-center justify-center"><FaRobot className="mr-2" /> AI Farming Assistant</h3>
                        </div>
                        <div className="p-6 bg-gray-50 flex-grow flex flex-col justify-between">
                            <div className="space-y-4">
                                <div className="bg-white p-3 rounded-lg rounded-tl-none shadow-sm max-w-[80%]">
                                    <p className="text-xs text-gray-600">My rice leaves are turning yellow.</p>
                                </div>
                                <div className="bg-primary-600 text-white p-3 rounded-lg rounded-tr-none shadow-sm max-w-[80%] self-end ml-auto">
                                    <p className="text-xs">It might be nitrogen deficiency. Please apply urea fertilizer.</p>
                                </div>
                            </div>
                            <div className="mt-6 relative">
                                <input type="text" placeholder="Ask AI..." className="w-full pl-4 pr-10 py-3 rounded-full border border-gray-300 focus:outline-none focus:ring-2 focus:ring-primary-500 text-sm" disabled />
                                <button className="absolute right-2 top-2 bg-primary-700 p-1.5 rounded-full text-white"><FaArrowRight /></button>
                            </div>
                        </div>
                    </motion.div>

                    {/* Weather Card */}
                    <motion.div
                        whileHover={{ y: -10 }}
                        onClick={() => navigate('/weather')}
                        className="bg-white rounded-3xl shadow-xl overflow-hidden border border-gray-100 flex flex-col cursor-pointer transition-all hover:shadow-2xl"
                    >
                        <div className="bg-primary-700 p-4 text-center">
                            <h3 className="text-white font-bold text-xl flex items-center justify-center"><FaCloudSun className="mr-2" /> Weather Forecast</h3>
                        </div>
                        <div className="p-6 relative overflow-hidden flex-grow flex flex-col justify-center text-white">
                            <div className="absolute inset-0 bg-gradient-to-br from-blue-400 to-blue-600"></div>
                            <div className="relative z-10 text-center space-y-4">
                                <FaCloudSun className="text-6xl mx-auto text-yellow-300" />
                                <h2 className="text-4xl font-bold">26°C</h2>
                                <p className="text-lg font-medium">Coimbatore, India</p>
                                <div className="flex justify-center space-x-4 text-sm opacity-90">
                                    <span>Humidity: 78%</span>
                                    <span>Wind: 12 km/h</span>
                                </div>
                            </div>
                        </div>
                    </motion.div>

                </div>
            </section>

            {/* Machinery Rentals Section */}
            <section className="container mx-auto px-6">
                <div className="flex justify-between items-center mb-8">
                    <h2 className="text-3xl font-bold text-gray-800 flex items-center"><FaTractor className="text-primary-600 mr-3" /> Machinery Rentals</h2>
                    <Link to="/machinery-rentals" className="text-primary-600 font-bold hover:underline">View All</Link>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {machinery.length > 0 ? (
                        machinery.slice(0, 3).map(item => (
                            <div key={item._id} className="bg-white rounded-xl shadow-lg overflow-hidden border border-gray-100 hover:shadow-xl transition duration-300">
                                <img
                                    src={item.image}
                                    alt={item.name}
                                    className="w-full h-48 object-cover"
                                    onError={(e) => e.target.src = 'https://images.unsplash.com/photo-1595123550441-d377e017de6a?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80'}
                                />
                                <div className="p-4">
                                    <h3 className="font-bold text-lg text-gray-800 line-clamp-1">{item.name}</h3>
                                    <p className="text-gray-500 text-sm mb-2 line-clamp-1">{item.description}</p>
                                    <div className="flex justify-between items-center">
                                        <span className="font-bold text-primary-600">₹{item.pricePerHour}/hour</span>
                                        <button
                                            onClick={() => navigate('/machinery-rentals')}
                                            className="px-4 py-2 bg-primary-600 text-white rounded-lg text-sm font-bold hover:bg-primary-700"
                                        >
                                            Rent Now
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))
                    ) : (
                        <p className="col-span-3 text-center text-gray-500 py-8">No machinery rentals available yet. Be the first to upload!</p>
                    )}
                </div>
            </section>

            {/* Government Schemes / Info Section */}
            <section className="container mx-auto px-6">
                <div className="bg-orange-50 rounded-3xl p-8 md:p-12 border border-orange-100 flex flex-col md:flex-row items-center justify-between">
                    <div className="mb-8 md:mb-0">
                        <h2 className="text-3xl font-bold text-gray-800 mb-4 flex items-center"><FaSeedling className="text-secondary-500 mr-3" /> Government Schemes</h2>
                        <div className="space-y-4">
                            <div className="bg-white p-4 rounded-xl shadow-sm border-l-4 border-secondary-500">
                                <h4 className="font-bold text-gray-800">PM Kisan Yojana</h4>
                                <p className="text-sm text-gray-600">Financial support for farmers.</p>
                            </div>
                            <div className="bg-white p-4 rounded-xl shadow-sm border-l-4 border-primary-500">
                                <h4 className="font-bold text-gray-800">Crop Insurance Scheme</h4>
                                <p className="text-sm text-gray-600">Protection against crop loss.</p>
                            </div>
                        </div>
                    </div>
                    <div className="md:w-1/3">
                        <img src="https://images.unsplash.com/photo-1625246333195-09d9b630dc0a?q=80&w=600&auto=format&fit=crop" className="rounded-2xl shadow-lg rotate-3 hover:rotate-0 transition duration-500" />
                    </div>
                </div>
            </section>
        </div>
    );
};

export default LandingPage;
