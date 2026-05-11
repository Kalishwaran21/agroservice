import React, { useEffect, useState } from 'react';
import { fetchMachinery } from '../services/api';
import { motion, AnimatePresence } from 'framer-motion';
import MachineryCard from '../components/MachineryCard';
import { FaSearch, FaLeaf, FaPlus } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';

const MachineryRentals = () => {
    const [machinery, setMachinery] = useState([]);
    const [filteredMachinery, setFilteredMachinery] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const navigate = useNavigate();

    useEffect(() => {
        const loadMachinery = async () => {
            try {
                const { data } = await fetchMachinery();
                setMachinery(data);
                setFilteredMachinery(data);
            } catch (error) {
                console.error("Failed to load machinery", error);
            }
        };
        loadMachinery();
    }, []);

    useEffect(() => {
        let result = machinery;
        if (searchTerm) {
            result = result.filter(item =>
                item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                item.location.toLowerCase().includes(searchTerm.toLowerCase())
            );
        }
        setFilteredMachinery(result);
    }, [searchTerm, machinery]);

    return (
        <div className="bg-gray-50 min-h-screen py-12">
            <div className="container mx-auto px-4">
                {/* Header */}
                <div className="flex flex-col md:flex-row justify-between items-end mb-12">
                    <div>
                        <h1 className="text-4xl font-extrabold text-gray-900 mb-2 flex items-center">
                            <FaLeaf className="text-primary-600 mr-3" /> Machinery Rentals
                        </h1>
                        <p className="text-gray-500 text-lg">Find and rent heavy machinery for your farm.</p>
                    </div>

                    <div className="flex gap-4 items-center mt-6 md:mt-0 w-full md:w-auto">
                        <div className="relative w-full md:w-80">
                            <FaSearch className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
                            <input
                                type="text"
                                placeholder="Search tractor, location..."
                                className="w-full pl-12 pr-4 py-3 border border-gray-200 rounded-full focus:outline-none focus:ring-2 focus:ring-primary-500 shadow-sm transition"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                        <button
                            onClick={() => navigate('/add-machinery')}
                            className="bg-primary-600 text-white px-6 py-3 rounded-full font-bold flex items-center hover:bg-primary-700 transition shadow-lg transform hover:-translate-y-1"
                        >
                            <FaPlus className="mr-2" /> Upload
                        </button>
                    </div>
                </div>

                {/* Grid */}
                <div>
                    <AnimatePresence>
                        <motion.div
                            layout
                            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8"
                        >
                            {filteredMachinery.map(item => (
                                <MachineryCard key={item._id} item={item} />
                            ))}
                        </motion.div>
                    </AnimatePresence>

                    {filteredMachinery.length === 0 && (
                        <div className="text-center py-24 bg-white rounded-3xl border border-dashed border-gray-300">
                            <h3 className="text-xl font-bold text-gray-800 mb-2">No machinery found</h3>
                            <button
                                onClick={() => setSearchTerm('')}
                                className="mt-4 text-primary-600 font-bold hover:underline"
                            >
                                Clear search
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default MachineryRentals;
