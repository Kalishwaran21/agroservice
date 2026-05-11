import React, { useEffect, useState } from 'react';
import { fetchProducts, deleteProduct, fetchUsers, deleteUser, fetchMachinery, createDeliveryUser } from '../services/api';
import { FaTrash, FaUser, FaBox, FaTractor, FaTruck, FaPlus } from 'react-icons/fa';

const AdminDashboard = () => {
    const [products, setProducts] = useState([]);
    const [users, setUsers] = useState([]);
    const [machineryCount, setMachineryCount] = useState(0);
    const [machinery, setMachinery] = useState([]);
    const [showUsers, setShowUsers] = useState(false);
    const [showProducts, setShowProducts] = useState(false);
    const [showMachinery, setShowMachinery] = useState(false);

    // Delivery User Logic
    const [showDelivery, setShowDelivery] = useState(false);
    const [deliveryUsers, setDeliveryUsers] = useState([]);
    const [showCreateDelivery, setShowCreateDelivery] = useState(false);
    const [deliveryFormData, setDeliveryFormData] = useState({
        name: '', email: '', password: '', phone: '', address: '', district: ''
    });

    const handleDeliveryChange = (e) => {
        setDeliveryFormData({ ...deliveryFormData, [e.target.name]: e.target.value });
    };

    const handleCreateDelivery = async (e) => {
        e.preventDefault();
        try {
            const { data } = await createDeliveryUser(deliveryFormData);
            setDeliveryUsers([...deliveryUsers, data]);
            setUsers([...users, data]); // Add to main user list too
            setShowCreateDelivery(false);
            setDeliveryFormData({ name: '', email: '', password: '', phone: '', address: '', district: '' });
            alert('Delivery Personnel Created Successfully');
        } catch (error) {
            console.error(error);
            alert(error.response?.data?.message || 'Failed to create delivery user');
        }
    };

    useEffect(() => {
        const getData = async () => {
            try {
                const { data: productsData } = await fetchProducts();
                setProducts(productsData);
                const { data: usersData } = await fetchUsers();
                setUsers(usersData);
                const { data: machineryData } = await fetchMachinery();
                setMachineryCount(machineryData.length);
                setMachinery(machineryData);
                setDeliveryUsers(usersData.filter(u => u.role === 'delivery'));
            } catch (error) {
                console.error(error);
            }
        };
        getData();
    }, []);

    const handleDeleteProduct = async (id) => {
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



    const handleDeleteUser = async (id) => {
        if (window.confirm('Are you sure you want to delete this user?')) {
            try {
                await deleteUser(id);
                setUsers(users.filter(u => u._id !== id));
            } catch (error) {
                console.error(error);
                alert('Failed to delete user');
            }
        }
    };

    return (
        <div className="space-y-12 mb-32">
            <h1 className="text-3xl font-bold text-gray-800">Admin Dashboard</h1>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div
                    className={`bg-white p-6 rounded-xl shadow-md border-l-4 border-blue-500 cursor-pointer transition hover:shadow-lg ${showProducts ? 'ring-2 ring-blue-500' : ''}`}
                    onClick={() => { setShowProducts(!showProducts); setShowUsers(false); setShowMachinery(false); setShowDelivery(false); }}
                >
                    <div className="flex items-center">
                        <div className="p-3 bg-blue-100 rounded-full mr-4 text-blue-600"><FaBox /></div>
                        <div>
                            <p className="text-gray-500 text-sm">Total Products</p>
                            <p className="text-2xl font-bold">{products.length}</p>
                            <p className="text-xs text-blue-500 font-semibold mt-1">Click to {showProducts ? 'Hide' : 'View'} List</p>
                        </div>
                    </div>
                </div>

                <div
                    className={`bg-white p-6 rounded-xl shadow-md border-l-4 border-orange-500 cursor-pointer transition hover:shadow-lg ${showMachinery ? 'ring-2 ring-orange-500' : ''}`}
                    onClick={() => { setShowMachinery(!showMachinery); setShowProducts(false); setShowUsers(false); setShowDelivery(false); }}
                >
                    <div className="flex items-center">
                        <div className="p-3 bg-orange-100 rounded-full mr-4 text-orange-600"><FaTractor /></div>
                        <div>
                            <p className="text-gray-500 text-sm">Total Machinery</p>
                            <p className="text-2xl font-bold">{machineryCount}</p>
                            <p className="text-xs text-orange-500 font-semibold mt-1">Click to {showMachinery ? 'Hide' : 'View'} List</p>
                        </div>
                    </div>
                </div>
                <div
                    className={`bg-white p-6 rounded-xl shadow-md border-l-4 border-purple-500 cursor-pointer transition hover:shadow-lg ${showUsers ? 'ring-2 ring-purple-500' : ''}`}
                    onClick={() => { setShowUsers(!showUsers); setShowProducts(false); setShowMachinery(false); setShowDelivery(false); }}
                >
                    <div className="flex items-center">
                        <div className="p-3 bg-purple-100 rounded-full mr-4 text-purple-600"><FaUser /></div>
                        <div>
                            <p className="text-gray-500 text-sm">Total Users</p>
                            <p className="text-2xl font-bold">{users.length}</p>
                            <p className="text-xs text-purple-500 font-semibold mt-1">Click to {showUsers ? 'Hide' : 'View'} List</p>
                        </div>
                    </div>
                </div>

                <div
                    className={`bg-white p-6 rounded-xl shadow-md border-l-4 border-green-500 cursor-pointer transition hover:shadow-lg ${showDelivery ? 'ring-2 ring-green-500' : ''}`}
                    onClick={() => { setShowDelivery(!showDelivery); setShowProducts(false); setShowMachinery(false); setShowUsers(false); }}
                >
                    <div className="flex items-center">
                        <div className="p-3 bg-green-100 rounded-full mr-4 text-green-600"><FaTruck /></div>
                        <div>
                            <p className="text-gray-500 text-sm">Delivery Personnel</p>
                            <p className="text-2xl font-bold">{deliveryUsers.length}</p>
                            <p className="text-xs text-green-500 font-semibold mt-1">Click to {showDelivery ? 'Hide' : 'View'} List</p>
                        </div>
                    </div>
                </div>
            </div>

            {
                showUsers && (
                    <div className="bg-white rounded-xl shadow-md overflow-hidden mb-8">
                        <div className="px-6 py-4 border-b border-gray-100 bg-purple-50">
                            <h2 className="text-xl font-bold text-gray-800">All Users</h2>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left">
                                <thead className="bg-gray-50 text-gray-600 uppercase text-xs font-semibold">
                                    <tr>
                                        <th className="px-6 py-3">ID</th>
                                        <th className="px-6 py-3">Name</th>
                                        <th className="px-6 py-3">Email</th>
                                        <th className="px-6 py-3">Role</th>
                                        <th className="px-6 py-3 text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {users.filter(user => user.role !== 'admin').map((user) => (
                                        <tr key={user._id} className="hover:bg-gray-50 transition duration-150">
                                            <td className="px-6 py-4 text-gray-500 text-sm">{user._id.substring(0, 10)}...</td>
                                            <td className="px-6 py-4 font-medium text-gray-900">{user.name}</td>
                                            <td className="px-6 py-4 text-gray-600">{user.email}</td>
                                            <td className="px-6 py-4">
                                                <span className={`px-2 py-1 rounded-full text-xs font-semibold ${user.role === 'admin' ? 'bg-red-100 text-red-700' : user.role === 'farmer' ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'}`}>
                                                    {user.role}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 text-right space-x-2">
                                                <button onClick={() => handleDeleteUser(user._id)} className="text-red-500 hover:text-red-700 transition duration-200"><FaTrash /></button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )
            }

            {
                showProducts && (
                    <div className="bg-white rounded-xl shadow-md overflow-hidden">
                        <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center">
                            <h2 className="text-xl font-bold text-gray-800">All Products</h2>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left">
                                <thead className="bg-gray-50 text-gray-600 uppercase text-xs font-semibold">
                                    <tr>
                                        <th className="px-6 py-3">ID</th>
                                        <th className="px-6 py-3">Product</th>
                                        <th className="px-6 py-3">Farmer</th>
                                        <th className="px-6 py-3">Price</th>
                                        <th className="px-6 py-3 text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {products.map((product) => (
                                        <tr key={product._id} className="hover:bg-gray-50 transition duration-150">
                                            <td className="px-6 py-4 text-gray-500 text-sm">{product._id.substring(0, 10)}...</td>
                                            <td className="px-6 py-4 font-medium text-gray-900 flex items-center">
                                                <img src={product.image} alt={product.name} className="h-8 w-8 rounded-full object-cover mr-3 bg-gray-200" onError={(e) => e.target.src = 'https://via.placeholder.com/40'} />
                                                {product.name}
                                            </td>
                                            <td className="px-6 py-4 text-gray-600">{product.farmer?.name || 'Unknown'}</td>
                                            <td className="px-6 py-4 text-gray-900 font-semibold">₹{product.price}</td>
                                            <td className="px-6 py-4 text-right space-x-2">
                                                <button onClick={() => handleDeleteProduct(product._id)} className="text-red-500 hover:text-red-700 transition duration-200"><FaTrash /></button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )
            }
            {
                showMachinery && (
                    <div className="bg-white rounded-xl shadow-md overflow-hidden">
                        <div className="px-6 py-4 border-b border-gray-100 bg-orange-50">
                            <h2 className="text-xl font-bold text-gray-800">All Machinery Rentals</h2>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left">
                                <thead className="bg-gray-50 text-gray-600 uppercase text-xs font-semibold">
                                    <tr>
                                        <th className="px-6 py-3">Machine</th>
                                        <th className="px-6 py-3">Owner</th>
                                        <th className="px-6 py-3">Price/Hr</th>
                                        <th className="px-6 py-3">Location</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {machinery.map((item) => (
                                        <tr key={item._id} className="hover:bg-gray-50 transition duration-150">
                                            <td className="px-6 py-4 font-medium text-gray-900 flex items-center">
                                                <img src={item.image} alt={item.name} className="h-10 w-10 rounded-lg object-cover mr-3 bg-gray-200" onError={(e) => e.target.src = 'https://via.placeholder.com/40'} />
                                                {item.name}
                                            </td>
                                            <td className="px-6 py-4 text-gray-600">{item.owner?.name || 'Unknown'}</td>
                                            <td className="px-6 py-4 text-gray-900 font-semibold">₹{item.pricePerHour}</td>
                                            <td className="px-6 py-4 text-gray-600">{item.location}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )
            }
            {
                showDelivery && (
                    <div className="bg-white rounded-xl shadow-md overflow-hidden mb-8">
                        <div className="px-6 py-4 border-b border-gray-100 bg-green-50 flex justify-between items-center">
                            <h2 className="text-xl font-bold text-gray-800">Delivery Personnel</h2>
                            <button
                                onClick={() => setShowCreateDelivery(!showCreateDelivery)}
                                className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center transition"
                            >
                                <FaPlus className="mr-2" /> Add New
                            </button>
                        </div>

                        {showCreateDelivery && (
                            <div className="p-6 bg-gray-50 border-b border-gray-100">
                                <form onSubmit={handleCreateDelivery} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <input type="text" name="name" placeholder="Name" required value={deliveryFormData.name} onChange={handleDeliveryChange} className="p-2 border rounded-md" />
                                    <input type="email" name="email" placeholder="Email" required value={deliveryFormData.email} onChange={handleDeliveryChange} className="p-2 border rounded-md" />
                                    <input type="password" name="password" placeholder="Password" required value={deliveryFormData.password} onChange={handleDeliveryChange} className="p-2 border rounded-md" />
                                    <input type="text" name="phone" placeholder="Phone" required value={deliveryFormData.phone} onChange={handleDeliveryChange} className="p-2 border rounded-md" />
                                    <input type="text" name="address" placeholder="Detail Address (Location)" required value={deliveryFormData.address} onChange={handleDeliveryChange} className="p-2 border rounded-md" />
                                    <input type="text" name="district" placeholder="District" required value={deliveryFormData.district} onChange={handleDeliveryChange} className="p-2 border rounded-md" />
                                    <button type="submit" className="bg-green-600 text-white py-2 rounded-md hover:bg-green-700 col-span-1 md:col-span-2">Create Account</button>
                                </form>
                            </div>
                        )}

                        <div className="overflow-x-auto">
                            <table className="w-full text-left">
                                <thead className="bg-gray-50 text-gray-600 uppercase text-xs font-semibold">
                                    <tr>
                                        <th className="px-6 py-3">ID</th>
                                        <th className="px-6 py-3">Name</th>
                                        <th className="px-6 py-3">Email</th>
                                        <th className="px-6 py-3">Phone</th>
                                        <th className="px-6 py-3">Location</th>
                                        <th className="px-6 py-3 text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {deliveryUsers.map((user) => (
                                        <tr key={user._id} className="hover:bg-gray-50 transition duration-150">
                                            <td className="px-6 py-4 text-gray-500 text-sm">{user._id.substring(0, 10)}...</td>
                                            <td className="px-6 py-4 font-medium text-gray-900">{user.name}</td>
                                            <td className="px-6 py-4 text-gray-600">{user.email}</td>
                                            <td className="px-6 py-4 text-gray-600">{user.phone}</td>
                                            <td className="px-6 py-4 text-gray-600">{user.address}</td>
                                            <td className="px-6 py-4 text-right space-x-2">
                                                <button onClick={() => handleDeleteUser(user._id)} className="text-red-500 hover:text-red-700 transition duration-200"><FaTrash /></button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )
            }
        </div >
    );
};

export default AdminDashboard;
