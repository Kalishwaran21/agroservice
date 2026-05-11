import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { FaSearch, FaLandmark, FaExternalLinkAlt, FaTag } from 'react-icons/fa';

const Schemes = () => {
    const [schemes, setSchemes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        const fetchSchemes = async () => {
            try {
                const { data } = await axios.get(`http://${window.location.hostname}:5000/api/schemes`);
                setSchemes(data);
            } catch (error) {
                console.error("Error fetching schemes", error);
            } finally {
                setLoading(false);
            }
        };

        fetchSchemes();

        // Polling for "Real-time" effect (every 30 seconds)
        const interval = setInterval(fetchSchemes, 30000);
        return () => clearInterval(interval);
    }, []);

    const filteredSchemes = schemes.filter(scheme =>
        scheme.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        scheme.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()))
    );

    return (
        <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-7xl mx-auto">

                {/* Header */}
                <div className="text-center mb-12">
                    <h1 className="text-4xl font-extrabold text-gray-900 mb-4 flex items-center justify-center">
                        <FaLandmark className="text-primary-600 mr-3" />
                        Government Agriculture Schemes
                    </h1>
                    <p className="text-lg text-gray-600 mb-8">Stay updated with the latest government initiatives, subsidies, and support programs.</p>

                    {/* Search */}
                    <div className="max-w-xl mx-auto relative flex items-center">
                        <FaSearch className="absolute left-4 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Search schemes (e.g., Kissan, Insurance)..."
                            className="w-full pl-12 pr-4 py-4 rounded-full border border-gray-300 shadow-sm focus:ring-2 focus:ring-primary-500 focus:border-transparent transition"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>

                {/* Schemes Grid */}
                {loading ? (
                    <div className="flex justify-center mt-20">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {filteredSchemes.map(scheme => (
                            <div key={scheme._id} className="bg-white rounded-xl shadow-md hover:shadow-xl transition-shadow duration-300 overflow-hidden flex flex-col border border-gray-100">
                                <div className="p-6 flex-grow">
                                    <div className="flex flex-wrap gap-2 mb-3">
                                        {scheme.tags.map((tag, idx) => (
                                            <span key={idx} className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                                                <FaTag className="mr-1 text-[10px]" /> {tag}
                                            </span>
                                        ))}
                                    </div>
                                    <h3 className="text-xl font-bold text-gray-900 mb-2">{scheme.title}</h3>
                                    <p className="text-gray-600 text-sm mb-4 line-clamp-3">{scheme.description}</p>

                                    <div className="bg-green-50 p-3 rounded-lg border border-green-100 mb-4">
                                        <p className="text-xs font-bold text-green-800 uppercase tracking-wide mb-1">Eligibility</p>
                                        <p className="text-sm text-gray-700">{scheme.eligibility}</p>
                                    </div>
                                </div>

                                <div className="px-6 py-4 bg-gray-50 border-t border-gray-100 flex justify-between items-center">
                                    <span className="text-xs text-gray-500">
                                        Updated: {new Date(scheme.updatedAt).toLocaleDateString()}
                                    </span>
                                    {scheme.applicationLink && (
                                        <a
                                            href={scheme.applicationLink}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-primary-600 hover:bg-primary-700 focus:outline-none"
                                        >
                                            Apply Now <FaExternalLinkAlt className="ml-2 text-xs" />
                                        </a>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {!loading && filteredSchemes.length === 0 && (
                    <div className="text-center mt-20 text-gray-500">
                        <p className="text-xl">No schemes found matching your search.</p>
                    </div>
                )}

            </div>
        </div>
    );
};

export default Schemes;
