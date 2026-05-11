import React, { useEffect, useState } from 'react';
import { fetchProducts } from '../services/api';
import { motion, AnimatePresence } from 'framer-motion';
import ProductCard from '../components/ProductCard';
import { FaSearch, FaFilter, FaLeaf } from 'react-icons/fa';

const ProductMarketplace = () => {
    const [products, setProducts] = useState([]);
    const [filteredProducts, setFilteredProducts] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [locationFilter, setLocationFilter] = useState('');
    const [category, setCategory] = useState('All');
    const [priceRange, setPriceRange] = useState(1000);

    useEffect(() => {
        const loadProducts = async () => {
            try {
                const { data } = await fetchProducts();
                setProducts(data);
                setFilteredProducts(data);
            } catch (error) {
                console.error("Failed to load products", error);
            }
        };
        loadProducts();
    }, []);

    useEffect(() => {
        let result = products;
        if (category !== 'All') {
            result = result.filter(p => p.category === category);
        }
        if (searchTerm) {
            result = result.filter(p => p.name.toLowerCase().includes(searchTerm.toLowerCase()));
        }
        if (locationFilter) {
            const lowerLoc = locationFilter.toLowerCase();
            result = result.filter(p =>
                p.location && (
                    (p.location.city && p.location.city.toLowerCase().includes(lowerLoc)) ||
                    (p.location.district && p.location.district.toLowerCase().includes(lowerLoc)) ||
                    (p.location.name && p.location.name.toLowerCase().includes(lowerLoc))
                )
            );
        }
        // Simple price filter assumption
        result = result.filter(p => p.price <= priceRange);

        setFilteredProducts(result);
    }, [category, searchTerm, locationFilter, priceRange, products]);

    const categories = ['All', 'Vegetables', 'Fruits', 'Grains', 'Dairy', 'Seeds', 'Fertilizers'];

    return (
        <div className="bg-gray-50 min-h-screen py-12">
            <div className="container mx-auto px-6">
                {/* Header */}
                <div className="flex flex-col md:flex-row justify-between items-end mb-12">
                    <div>
                        <h1 className="text-4xl font-extrabold text-gray-900 mb-2 flex items-center">
                            <FaLeaf className="text-primary-600 mr-3" /> Agri E-Shop
                        </h1>
                        <p className="text-gray-500 text-lg">Browse premium agricultural products at fair prices.</p>
                    </div>

                    {/* Search Bar */}
                    <div className="relative w-full md:w-96 mt-6 md:mt-0">
                        <FaSearch className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Search seeds, crops..."
                            className="w-full pl-12 pr-4 py-3 border border-gray-200 rounded-full focus:outline-none focus:ring-2 focus:ring-primary-500 shadow-sm transition"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>

                <div className="flex flex-col lg:flex-row gap-10">
                    {/* Sidebar Filters */}
                    <aside className="w-full lg:w-1/4 space-y-8">
                        <div className="bg-white p-6 rounded-3xl shadow-lg border border-gray-100 sticky top-24">
                            <div className="flex items-center mb-6">
                                <FaFilter className="text-primary-600 mr-2" />
                                <h3 className="text-xl font-bold text-gray-800">Filters</h3>
                            </div>

                            <div className="mb-8">
                                <h4 className="font-bold text-gray-700 mb-4">Location</h4>
                                <input
                                    type="text"
                                    placeholder="City or District..."
                                    value={locationFilter}
                                    onChange={(e) => setLocationFilter(e.target.value)}
                                    className="w-full border border-gray-200 rounded-xl px-4 py-2 focus:ring-2 focus:ring-primary-500 outline-none"
                                />
                            </div>

                            <div className="mb-8">
                                <h4 className="font-bold text-gray-700 mb-4">Categories</h4>
                                <div className="space-y-2">
                                    {categories.map(cat => (
                                        <button
                                            key={cat}
                                            onClick={() => setCategory(cat)}
                                            className={`block w-full text-left px-4 py-2 rounded-xl text-sm font-medium transition duration-200 ${category === cat
                                                ? 'bg-primary-50 text-primary-700 border border-primary-100'
                                                : 'text-gray-600 hover:bg-gray-50'
                                                }`}
                                        >
                                            {cat}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div>
                                <h4 className="font-bold text-gray-700 mb-4">Max Price: ₹{priceRange}</h4>
                                <input
                                    type="range"
                                    min="0"
                                    max="1000"
                                    value={priceRange}
                                    onChange={(e) => setPriceRange(Number(e.target.value))}
                                    className="w-full accent-primary-600 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                                />
                            </div>
                        </div>
                    </aside>

                    {/* Product Grid */}
                    <main className="w-full lg:w-3/4">
                        <AnimatePresence>
                            <motion.div
                                layout
                                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8"
                            >
                                {filteredProducts.map(product => (
                                    <ProductCard key={product._id} product={product} />
                                ))}
                            </motion.div>
                        </AnimatePresence>

                        {filteredProducts.length === 0 && (
                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                className="text-center py-24 bg-white rounded-3xl border border-dashed border-gray-300"
                            >
                                <div className="text-gray-400 text-6xl mb-4">🔍</div>
                                <h3 className="text-xl font-bold text-gray-800 mb-2">No products found</h3>
                                <p className="text-gray-500">Try adjusting your filters or search term.</p>
                                <button
                                    onClick={() => { setCategory('All'); setSearchTerm(''); setLocationFilter(''); setPriceRange(1000) }}
                                    className="mt-6 text-primary-600 font-bold hover:underline"
                                >
                                    Clear all filters
                                </button>
                            </motion.div>
                        )}
                    </main>
                </div>
            </div>
        </div>
    );
};

export default ProductMarketplace;
