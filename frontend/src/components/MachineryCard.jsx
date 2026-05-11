import React from 'react';
import { motion } from 'framer-motion';
import { FaPhoneAlt, FaMapMarkerAlt } from 'react-icons/fa';

const MachineryCard = ({ item }) => {
    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            whileHover={{ y: -8, transition: { duration: 0.2 } }}
            className="bg-white rounded-2xl shadow-lg hover:shadow-2xl overflow-hidden border border-gray-100 flex flex-col h-full transition-all duration-300 group"
        >
            <div className="block relative h-56 overflow-hidden">
                <img
                    src={item.image}
                    alt={item.name}
                    className="w-full h-full object-cover transition duration-700 group-hover:scale-110"
                    onError={(e) => e.target.src = 'https://images.unsplash.com/photo-1595123550441-d377e017de6a?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80'}
                />
                <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-bold shadow-sm text-gray-800 border border-gray-200">
                    ${item.pricePerHour}/hr
                </div>
            </div>

            <div className="p-5 flex-grow flex flex-col">
                <div className="flex justify-between items-start mb-2">
                    <h3 className="text-xl font-bold text-gray-800 hover:text-primary-600 transition-colors line-clamp-1">{item.name}</h3>
                </div>

                <p className="text-sm text-gray-500 mb-4 line-clamp-2 leading-relaxed">{item.description}</p>

                <div className="mt-auto space-y-2 text-sm text-gray-600">
                    <div className="flex items-center">
                        <FaMapMarkerAlt className="text-primary-500 mr-2" />
                        <span>{item.location}</span>
                    </div>
                    <div className="flex items-center">
                        <FaPhoneAlt className="text-primary-500 mr-2" />
                        <span>{item.contact}</span>
                    </div>
                </div>

                <div className="mt-4 pt-4 border-t border-gray-50 flex items-center justify-between">
                    <span className="text-xs text-gray-400 font-medium">Owner: {item.owner?.name || 'Local Farmer'}</span>
                    <button className="text-sm font-bold text-primary-600 hover:text-primary-800">
                        View Details
                    </button>
                </div>
            </div>
        </motion.div>
    );
};

export default MachineryCard;
