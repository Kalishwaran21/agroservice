import React, { useEffect, useState, useContext } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { fetchProductById } from '../services/api';
import { CartContext } from '../context/CartContext';
import { FaArrowLeft, FaShoppingCart, FaStar, FaLeaf, FaTruck, FaCreditCard, FaMapMarkerAlt } from 'react-icons/fa';
import { motion } from 'framer-motion';

const ProductDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [product, setProduct] = useState(null);
    const { addToCart } = useContext(CartContext);
    const [quantity, setQuantity] = useState(1);
    const [activeTab, setActiveTab] = useState('description');

    const user = JSON.parse(sessionStorage.getItem('userInfo'));
    const isOwner = user && product && (product.farmer === user._id || (product.farmer?._id === user._id));

    useEffect(() => {
        const loadProduct = async () => {
            try {
                const { data } = await fetchProductById(id);
                setProduct(data);
            } catch (error) {
                console.error("Error loading product", error);
            }
        };
        loadProduct();
    }, [id]);

    const handleOrderNow = () => {
        // Add to cart multiple times based on quantity
        // Note: Better to update addToCart to accept quantity, but using loop for now as per existing logic
        for (let i = 0; i < quantity; i++) addToCart(product);
        navigate('/order');
    };

    if (!product) return (
        <div className="min-h-screen flex items-center justify-center">
            <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-primary-600"></div>
        </div>
    );

    return (
        <div className="bg-gray-50 min-h-screen py-12">
            <div className="container mx-auto px-6">
                <Link to="/products" className="inline-flex items-center text-gray-500 hover:text-primary-600 font-bold mb-8 transition">
                    <FaArrowLeft className="mr-2" /> Back to Market
                </Link>

                <div className="bg-white rounded-3xl shadow-xl overflow-hidden border border-gray-100">
                    <div className="md:flex">
                        {/* Image Section */}
                        <div className="md:w-1/2 h-[500px] relative bg-gray-100">
                            <img
                                src={product.image}
                                alt={product.name}
                                className="w-full h-full object-cover"
                                onError={(e) => e.target.src = 'https://images.unsplash.com/photo-1627905646269-7f034dcc5738?q=80&w=1000&auto=format&fit=crop'}
                            />
                            <div className="absolute top-6 left-6 bg-white/90 backdrop-blur-md px-4 py-2 rounded-full text-sm font-bold shadow-sm uppercase tracking-wide text-gray-800 flex items-center">
                                <FaLeaf className="text-primary-500 mr-2" /> {product.category}
                            </div>
                        </div>

                        {/* Details Section */}
                        <div className="md:w-1/2 p-8 md:p-12 flex flex-col justify-center">
                            <div className="flex items-center space-x-2 text-yellow-400 mb-4 text-sm">
                                <FaStar /><FaStar /><FaStar /><FaStar /><FaStar className="text-gray-300" />
                                <span className="text-gray-400 font-medium ml-2">(24 Reviews)</span>
                            </div>

                            <h1 className="text-4xl font-extrabold text-gray-900 mb-4 tracking-tight">{product.name}</h1>

                            <div className="flex items-end mb-6">
                                <p className="text-5xl font-extrabold text-primary-600">₹{product.price}</p>
                                <span className="text-gray-400 font-bold text-xl ml-2 mb-2">/ {product.unit}</span>
                            </div>

                            <p className="text-gray-600 leading-relaxed mb-8 text-lg">
                                {product.description}
                            </p>

                            <div className="mb-8 p-6 bg-blue-50 rounded-2xl border border-blue-100">
                                <h3 className="text-sm font-bold text-blue-800 uppercase tracking-wide mb-3 flex items-center">
                                    <FaMapMarkerAlt className="mr-2" /> Product Location
                                </h3>
                                <div className="grid grid-cols-2 gap-4 text-sm">
                                    <div>
                                        <p className="text-gray-500">Farm / Location</p>
                                        <p className="font-semibold text-gray-800">{(product.location && product.location.name) || 'Not Specified'}</p>
                                    </div>
                                    <div>
                                        <p className="text-gray-500">Village / City</p>
                                        <p className="font-semibold text-gray-800">{(product.location && product.location.city) || 'Not Specified'}</p>
                                    </div>
                                    <div>
                                        <p className="text-gray-500">District</p>
                                        <p className="font-semibold text-gray-800">{(product.location && product.location.district) || 'Not Specified'}</p>
                                    </div>
                                    <div>
                                        <p className="text-gray-500">Postal Code</p>
                                        <p className="font-semibold text-gray-800">{(product.location && product.location.postalCode) || 'Not Specified'}</p>
                                    </div>
                                </div>
                            </div>

                            {isOwner && (
                                <div className="bg-red-50 border-l-4 border-red-500 p-4 mb-6 rounded-r-lg">
                                    <p className="text-red-700 font-medium flex items-center">
                                        <FaLeaf className="mr-2" />
                                        This is your own product. You cannot purchase it.
                                    </p>
                                </div>
                            )}

                            <div className="flex items-center space-x-6 mb-8 p-4 bg-gray-50 rounded-2xl border border-gray-100">
                                <div className="flex items-center space-x-3">
                                    <div className="h-10 w-10 bg-white rounded-full flex items-center justify-center shadow-sm">
                                        <FaTruck className="text-secondary-500" />
                                    </div>
                                    <div>
                                        <p className="text-xs font-bold text-gray-500 uppercase">Delivery</p>
                                        <p className="text-sm font-bold text-gray-800">2-3 Days</p>
                                    </div>
                                </div>
                                <div className="w-px h-10 bg-gray-200"></div>
                                <div className="flex items-center space-x-3">
                                    <div className="h-10 w-10 bg-white rounded-full flex items-center justify-center shadow-sm">
                                        <FaLeaf className="text-green-500" />
                                    </div>
                                    <div>
                                        <p className="text-xs font-bold text-gray-500 uppercase">Quality</p>
                                        <p className="text-sm font-bold text-gray-800">Organic</p>
                                    </div>
                                </div>
                            </div>



                            <div className="flex space-x-4">
                                <div className="flex items-center border-2 border-gray-200 rounded-xl px-4">
                                    <button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="text-gray-400 hover:text-primary-600 font-bold text-xl px-2">-</button>
                                    <span className="font-bold text-gray-800 w-8 text-center">{quantity}</span>
                                    <button onClick={() => setQuantity(quantity + 1)} className="text-gray-400 hover:text-primary-600 font-bold text-xl px-2">+</button>
                                </div>
                                <motion.button
                                    whileTap={{ scale: 0.95 }}
                                    onClick={() => {
                                        if (!isOwner) for (let i = 0; i < quantity; i++) addToCart(product);
                                    }}
                                    disabled={isOwner}
                                    className={`flex-1 font-bold py-4 rounded-xl shadow-lg transition duration-300 flex items-center justify-center text-lg ${isOwner ? 'bg-gray-200 text-gray-400 cursor-not-allowed border-none' : 'bg-white text-gray-900 border-2 border-gray-900 hover:bg-gray-50'}`}
                                >
                                    <FaShoppingCart className="mr-3" /> {isOwner ? 'Your Product' : 'Add to Cart'}
                                </motion.button>
                                <motion.button
                                    whileTap={{ scale: 0.95 }}
                                    onClick={() => {
                                        if (!isOwner) handleOrderNow();
                                    }}
                                    disabled={isOwner}
                                    className={`flex-1 font-bold py-4 rounded-xl shadow-lg transition duration-300 flex items-center justify-center text-lg ${isOwner ? 'bg-gray-300 text-gray-500 cursor-not-allowed' : 'bg-primary-600 text-white hover:bg-primary-700'}`}
                                >
                                    <FaCreditCard className="mr-3" /> {isOwner ? 'Owned' : 'Order Now'}
                                </motion.button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ProductDetails;
