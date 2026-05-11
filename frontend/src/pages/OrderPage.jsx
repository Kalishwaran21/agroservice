import React, { useContext, useState } from 'react';
import { CartContext } from '../context/CartContext';
import { useNavigate } from 'react-router-dom';
import { createOrder } from '../services/api';
import { FaCreditCard, FaLock, FaCheckCircle, FaMoneyBillWave } from 'react-icons/fa';

const tamilNaduDistricts = ["Ariyalur", "Chengalpattu", "Chennai", "Coimbatore", "Cuddalore", "Dharmapuri", "Dindigul", "Erode", "Kallakurichi", "Kanchipuram", "Kanyakumari", "Karur", "Krishnagiri", "Madurai", "Mayiladuthurai", "Nagapattinam", "Namakkal", "Nilgiris", "Perambalur", "Pudukkottai", "Ramanathapuram", "Ranipet", "Salem", "Sivaganga", "Tenkasi", "Thanjavur", "Theni", "Thoothukudi", "Tiruchirappalli", "Tirunelveli", "Tirupathur", "Tiruppur", "Tiruvallur", "Tiruvannamalai", "Tiruvarur", "Vellore", "Viluppuram", "Virudhunagar"];

const OrderPage = () => {
    const { cartItems, clearCart } = useContext(CartContext);
    const navigate = useNavigate();

    const [shippingAddress, setShippingAddress] = useState({
        fullName: '',
        phoneNumber: '',
        address: '',
        city: '',
        district: '',
        postalCode: '',
        country: ''
    });
    const [paymentMethod, setPaymentMethod] = useState('PayPal');
    const [loading, setLoading] = useState(false);

    // Calculate Total
    const itemsPrice = cartItems.reduce((acc, item) => acc + item.price * item.qty, 0);
    const shippingPrice = itemsPrice > 100 ? 0 : 10; // Example logic
    const taxPrice = Number((0.15 * itemsPrice).toFixed(2));
    const totalPrice = (itemsPrice + shippingPrice + taxPrice).toFixed(2);

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setShippingAddress(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const placeOrderHandler = async (e) => {
        e.preventDefault();
        setLoading(true);

        const orderData = {
            orderItems: cartItems.map(item => ({
                name: item.name,
                qty: item.qty,
                image: item.image,
                price: item.price,
                product: item._id, // Product ID
                farmer: item.farmer?._id || item.farmer // Handle if farmer is object or ID
            })),
            shippingAddress,
            paymentMethod,
            itemsPrice,
            shippingPrice,
            taxPrice,
            totalPrice
        };

        try {
            await createOrder(orderData);
            clearCart();
            alert('Order Placed Successfully!');
            navigate('/my-orders');
        } catch (error) {
            console.error("Order Failed", error);
            alert("Order Failed: " + (error.response?.data?.message || error.message));
        } finally {
            setLoading(false);
        }
    };

    if (cartItems.length === 0) {
        return (
            <div className="container mx-auto px-6 py-20 text-center">
                <h2 className="text-2xl font-bold mb-4">Your cart is empty</h2>
                <button onClick={() => navigate('/products')} className="text-primary-600 hover:underline">Go Shopping</button>
            </div>
        );
    }

    return (
        <div className="bg-gray-50 min-h-screen py-10">
            <div className="container mx-auto px-4 md:px-6">
                <h1 className="text-3xl font-bold text-gray-900 mb-8 text-center">Checkout & Place Order</h1>

                <div className="flex flex-col lg:flex-row gap-8">
                    {/* Order Details Form */}
                    <div className="lg:w-2/3 bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                        <h2 className="text-xl font-bold text-gray-800 mb-6 flex items-center"><FaCheckCircle className="mr-2 text-primary-600" /> Shipping Details</h2>
                        <form id="order-form" onSubmit={placeOrderHandler} className="space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                                    <input required type="text" name="fullName" value={shippingAddress.fullName} onChange={handleInputChange} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 outline-none" placeholder="John Doe" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
                                    <input required type="tel" name="phoneNumber" value={shippingAddress.phoneNumber} onChange={handleInputChange} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 outline-none" placeholder="+1 234 567 890" />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
                                <textarea required name="address" value={shippingAddress.address} onChange={handleInputChange} rows="2" className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 outline-none" placeholder="123 Farm Street" />
                            </div>
                            <div className="grid grid-cols-3 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">District</label>
                                    <select 
                                        name="district" 
                                        value={shippingAddress.district} 
                                        onChange={handleInputChange} 
                                        className="w-full px-4 py-2 border rounded-lg outline-none bg-white"
                                        required
                                    >
                                        <option value="" disabled>Select District</option>
                                        {tamilNaduDistricts.map(d => (
                                            <option key={d} value={d}>{d}</option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Postal Code</label>
                                    <input type="text" name="postalCode" value={shippingAddress.postalCode} onChange={handleInputChange} className="w-full px-4 py-2 border rounded-lg outline-none" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Country</label>
                                    <input type="text" name="country" value={shippingAddress.country} onChange={handleInputChange} className="w-full px-4 py-2 border rounded-lg outline-none" />
                                </div>
                            </div>

                            <div className="pt-6">
                                <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center"><FaMoneyBillWave className="mr-2 text-primary-600" /> Payment Method</h2>
                                <div className="flex space-x-4">
                                    <label className={`flex-1 border p-4 rounded-xl cursor-pointer transition ${paymentMethod === 'PayPal' ? 'border-primary-600 bg-primary-50 ring-1 ring-primary-600' : 'border-gray-200 hover:border-gray-300'}`}>
                                        <input type="radio" name="paymentMethod" value="PayPal" checked={paymentMethod === 'PayPal'} onChange={(e) => setPaymentMethod(e.target.value)} className="hidden" />
                                        <div className="flex flex-col items-center">
                                            <FaCreditCard className="text-2xl mb-2 text-blue-600" />
                                            <span className="font-bold text-gray-700">Online Payment</span>
                                        </div>
                                    </label>
                                    <label className={`flex-1 border p-4 rounded-xl cursor-pointer transition ${paymentMethod === 'COD' ? 'border-primary-600 bg-primary-50 ring-1 ring-primary-600' : 'border-gray-200 hover:border-gray-300'}`}>
                                        <input type="radio" name="paymentMethod" value="COD" checked={paymentMethod === 'COD'} onChange={(e) => setPaymentMethod(e.target.value)} className="hidden" />
                                        <div className="flex flex-col items-center">
                                            <FaMoneyBillWave className="text-2xl mb-2 text-green-600" />
                                            <span className="font-bold text-gray-700">Cash on Delivery</span>
                                        </div>
                                    </label>
                                </div>
                            </div>
                        </form>
                    </div>

                    {/* Order Summary */}
                    <div className="lg:w-1/3">
                        <div className="bg-white p-6 rounded-2xl shadow-xl border border-gray-100 sticky top-24">
                            <h2 className="text-xl font-bold text-gray-800 mb-4">Order Summary</h2>
                            <div className="space-y-3 mb-6 max-h-60 overflow-y-auto pr-2 custom-scrollbar">
                                {cartItems.map((item) => (
                                    <div key={item._id} className="flex justify-between items-center text-sm">
                                        <div className="flex items-center">
                                            <span className="font-bold text-gray-800 w-6">{item.qty}x</span>
                                            <span className="text-gray-600 truncate max-w-[120px]" title={item.name}>{item.name}</span>
                                        </div>
                                        <span className="font-medium text-gray-900">₹{(item.price * item.qty).toFixed(2)}</span>
                                    </div>
                                ))}
                            </div>
                            <div className="border-t border-gray-100 pt-4 space-y-2 text-gray-600">
                                <div className="flex justify-between"><span>Items</span><span>${itemsPrice.toFixed(2)}</span></div>
                                <div className="flex justify-between"><span>Shipping</span><span>${shippingPrice.toFixed(2)}</span></div>
                                <div className="flex justify-between"><span>Tax (15%)</span><span>${taxPrice}</span></div>
                                <div className="flex justify-between text-xl font-bold text-gray-900 pt-2 border-t border-gray-100">
                                    <span>Total</span>
                                    <span>${totalPrice}</span>
                                </div>
                            </div>

                            <button
                                type="submit"
                                form="order-form"
                                disabled={loading}
                                className="w-full mt-6 py-4 bg-gray-900 text-white font-bold rounded-xl shadow-lg hover:bg-primary-700 transition duration-300 disabled:opacity-50"
                            >
                                {loading ? 'Placing Order...' : 'Place Order'}
                            </button>
                            <div className="mt-4 text-center text-xs text-gray-400 flex items-center justify-center">
                                <FaLock className="mr-1" /> Secure SSL Encryption
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default OrderPage;
