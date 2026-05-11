import React, { useContext } from 'react';
import { motion } from 'framer-motion';
import { FaShoppingCart } from 'react-icons/fa';
import { CartContext } from '../context/CartContext';
import { useNavigate } from 'react-router-dom';

const ProductCard = ({ product }) => {
    const { addToCart } = useContext(CartContext);
    const navigate = useNavigate();

    const user = JSON.parse(sessionStorage.getItem('userInfo'));
    const isOwner = user && (product.farmer === user._id || (product.farmer?._id === user._id));

    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            whileHover={{ y: -8, transition: { duration: 0.2 } }}
            onClick={() => navigate(`/products/${product._id}`)}
            className="bg-white rounded-2xl shadow-lg hover:shadow-2xl overflow-hidden border border-gray-100 flex flex-col h-full transition-all duration-300 group cursor-pointer"
        >
            <div className="block relative h-56 overflow-hidden">
                <img
                    src={product.image}
                    alt={product.name}
                    className="w-full h-full object-cover transition duration-700 group-hover:scale-110"
                    onError={(e) => e.target.src = 'https://images.unsplash.com/photo-1627905646269-7f034dcc5738?q=80&w=1000&auto=format&fit=crop'}
                />
                <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-bold shadow-sm uppercase tracking-wide text-gray-800">
                    {product.category}
                </div>
                {product.quantity <= 0 && (
                    <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                        <span className="bg-red-500 text-white px-4 py-2 font-bold rounded-lg rotate-12 shadow-lg border-2 border-white">SOLD OUT</span>
                    </div>
                )}
                {isOwner && (
                    <div className="absolute top-3 right-3 bg-red-500 text-white px-3 py-1 rounded-full text-xs font-bold shadow-sm uppercase tracking-wide z-10">
                        Own Product
                    </div>
                )}
            </div>

            <div className="p-5 flex-grow flex flex-col">
                <div className="flex justify-between items-start mb-2">
                    <div>
                        <h3 className="text-xl font-bold text-gray-800 hover:text-primary-600 transition-colors line-clamp-1" title={product.name}>{product.name}</h3>
                        <p className="text-sm text-gray-400 font-medium">By {product.farmer?.name || 'Local Farmer'}</p>
                    </div>
                </div>

                <p className="text-sm text-gray-500 mb-4 line-clamp-2 leading-relaxed">{product.description}</p>

                <div className="mt-auto flex justify-between items-center pt-4 border-t border-gray-50">
                    <div>
                        <p className="text-primary-600 text-2xl font-extrabold flex items-center">
                            ₹<span className="ml-[1px]">{product.price}</span>
                        </p>
                        <p className="text-xs text-gray-400 font-medium ml-1">per {product.unit}</p>
                    </div>

                    <button
                        onClick={(e) => {
                            e.stopPropagation();
                            if (!isOwner) addToCart(product);
                        }}
                        disabled={product.quantity <= 0 || isOwner}
                        className={`p-3 rounded-xl transition duration-300 shadow-md ${product.quantity > 0 && !isOwner
                            ? 'bg-gray-900 text-white hover:bg-primary-600 transform active:scale-95'
                            : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                            }`}
                        title={isOwner ? "You cannot buy your own product" : ""}
                    >
                        <FaShoppingCart className="text-lg" />
                    </button>
                </div>
            </div>
        </motion.div>
    );
};

export default ProductCard;
