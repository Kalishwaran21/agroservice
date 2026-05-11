import React, { useState } from 'react';
import { createProduct } from '../services/api';
import { useNavigate } from 'react-router-dom';

const AddProduct = () => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        name: '',
        description: '',
        price: '',
        category: '',
        image: '',
        quantity: '',
        unit: 'kg',
        location: {
            name: '',
            city: '',
            district: '',
            postalCode: ''
        }
    });
    const [imagePreview, setImagePreview] = useState(null);
    const [error, setError] = useState('');

    const handleChange = (e) => {
        if (e.target.name.startsWith('location.')) {
            const field = e.target.name.split('.')[1];
            setFormData({
                ...formData,
                location: { ...formData.location, [field]: e.target.value }
            });
        } else {
            setFormData({ ...formData, [e.target.name]: e.target.value });
        }
    };

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            if (file.size > 5 * 1024 * 1024) {
                setError("File size too large. Please select an image under 5MB.");
                return;
            }
            const reader = new FileReader();
            reader.onloadend = () => {
                setFormData({ ...formData, image: reader.result });
                setImagePreview(reader.result);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await createProduct(formData);
            navigate('/dashboard');
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to add product');
        }
    };

    return (
        <div className="max-w-2xl mx-auto bg-white p-8 rounded-2xl shadow-lg">
            <h1 className="text-3xl font-bold mb-6 text-gray-800">Add New Product</h1>
            {error && <div className="bg-red-100 text-red-700 p-3 rounded mb-4">{error}</div>}

            <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label className="block text-gray-700 text-sm font-semibold mb-2">Product Name</label>
                        <input type="text" name="name" onChange={handleChange} className="w-full border border-gray-300 rounded-lg py-3 px-4 focus:ring-2 focus:ring-primary-500 outline-none" required />
                    </div>
                    <div>
                        <label className="block text-gray-700 text-sm font-semibold mb-2">Category</label>
                        <select name="category" onChange={handleChange} className="w-full border border-gray-300 rounded-lg py-3 px-4 focus:ring-2 focus:ring-primary-500 outline-none bg-white">
                            <option value="">Select Category</option>
                            <option value="Vegetables">Vegetables</option>
                            <option value="Fruits">Fruits</option>
                            <option value="Grains">Grains</option>
                            <option value="Dairy">Dairy</option>
                        </select>
                    </div>
                </div>

                <div>
                    <label className="block text-gray-700 text-sm font-semibold mb-2">Description</label>
                    <textarea name="description" rows="3" onChange={handleChange} className="w-full border border-gray-300 rounded-lg py-3 px-4 focus:ring-2 focus:ring-primary-500 outline-none" required></textarea>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div>
                        <label className="block text-gray-700 text-sm font-semibold mb-2">Price</label>
                        <input type="number" name="price" onChange={handleChange} className="w-full border border-gray-300 rounded-lg py-3 px-4 focus:ring-2 focus:ring-primary-500 outline-none" required />
                    </div>
                    <div>
                        <label className="block text-gray-700 text-sm font-semibold mb-2">Quantity</label>
                        <input type="number" name="quantity" onChange={handleChange} className="w-full border border-gray-300 rounded-lg py-3 px-4 focus:ring-2 focus:ring-primary-500 outline-none" required />
                    </div>
                    <div>
                        <label className="block text-gray-700 text-sm font-semibold mb-2">Unit</label>
                        <select name="unit" onChange={handleChange} className="w-full border border-gray-300 rounded-lg py-3 px-4 focus:ring-2 focus:ring-primary-500 outline-none bg-white">
                            <option value="kg">kg</option>
                            <option value="ton">ton</option>
                            <option value="piece">piece</option>
                            <option value="liter">liter</option>
                            <option value="box">box</option>
                        </select>
                    </div>
                </div>

                <div>
                    <label className="block text-gray-700 text-sm font-semibold mb-2">Product Image</label>
                    <div className="mt-1 flex flex-col items-center space-y-4">
                        {imagePreview && (
                            <div className="relative w-full h-48 rounded-xl overflow-hidden border border-gray-200 shadow-sm">
                                <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                                <button 
                                    type="button"
                                    onClick={() => { setImagePreview(null); setFormData({...formData, image: ''}); }}
                                    className="absolute top-2 right-2 bg-red-500 text-white p-1 rounded-full hover:bg-red-600 transition"
                                >
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                    </svg>
                                </button>
                            </div>
                        )}
                        <div className="w-full">
                            <input
                                type="file"
                                accept="image/*"
                                onChange={handleImageChange}
                                className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-primary-50 file:text-primary-700 hover:file:bg-primary-100 transition border border-gray-200 p-2 rounded-lg"
                                required={!formData.image}
                            />
                            <p className="text-xs text-gray-500 mt-2">Upload a clear photo of your product (Max 5MB).</p>
                        </div>
                    </div>
                </div>

                <div className="border-t pt-4">
                    <h2 className="text-lg font-bold text-gray-800 mb-4">Product Location</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-gray-700 text-sm font-semibold mb-2">Farm/Location Name</label>
                            <input type="text" name="location.name" onChange={handleChange} className="w-full border border-gray-300 rounded-lg py-3 px-4 focus:ring-2 focus:ring-primary-500 outline-none" placeholder="e.g. Green Valley Farm" />
                        </div>
                        <div>
                            <label className="block text-gray-700 text-sm font-semibold mb-2">Village / City</label>
                            <input type="text" name="location.city" onChange={handleChange} className="w-full border border-gray-300 rounded-lg py-3 px-4 focus:ring-2 focus:ring-primary-500 outline-none" placeholder="e.g. Vadipatti" required />
                        </div>
                        <div>
                            <label className="block text-gray-700 text-sm font-semibold mb-2">District</label>
                            <input type="text" name="location.district" onChange={handleChange} className="w-full border border-gray-300 rounded-lg py-3 px-4 focus:ring-2 focus:ring-primary-500 outline-none" placeholder="e.g. Madurai" required />
                        </div>
                        <div>
                            <label className="block text-gray-700 text-sm font-semibold mb-2">Postal Code</label>
                            <input type="text" name="location.postalCode" onChange={handleChange} className="w-full border border-gray-300 rounded-lg py-3 px-4 focus:ring-2 focus:ring-primary-500 outline-none" placeholder="e.g. 625218" required />
                        </div>
                    </div>
                </div>

                <div className="flex justify-end pt-4">
                    <button type="button" onClick={() => navigate('/dashboard')} className="mr-4 text-gray-600 hover:text-gray-800 font-medium">Cancel</button>
                    <button type="submit" className="bg-primary-600 hover:bg-primary-700 text-white font-bold py-3 px-8 rounded-full shadow-lg transition duration-300">
                        Add Product
                    </button>
                </div>
            </form>
        </div>
    );
};

export default AddProduct;
