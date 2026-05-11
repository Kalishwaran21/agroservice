import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { register, verifyOtp } from '../services/api';

const tamilNaduDistricts = ["Ariyalur", "Chengalpattu", "Chennai", "Coimbatore", "Cuddalore", "Dharmapuri", "Dindigul", "Erode", "Kallakurichi", "Kanchipuram", "Kanyakumari", "Karur", "Krishnagiri", "Madurai", "Mayiladuthurai", "Nagapattinam", "Namakkal", "Nilgiris", "Perambalur", "Pudukkottai", "Ramanathapuram", "Ranipet", "Salem", "Sivaganga", "Tenkasi", "Thanjavur", "Theni", "Thoothukudi", "Tiruchirappalli", "Tirunelveli", "Tirupathur", "Tiruppur", "Tiruvallur", "Tiruvannamalai", "Tiruvarur", "Vellore", "Viluppuram", "Virudhunagar"];

const Register = () => {
    const navigate = useNavigate();
    const [step, setStep] = useState(1); // 1: Register, 2: OTP
    const [error, setError] = useState('');
    const [formData, setFormData] = useState({
        name: '',
        phone: '',
        address: '',
        district: '',
        email: '',
        password: '',
        role: 'buyer',
    });
    const [otp, setOtp] = useState('');

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleRegister = async (e) => {
        e.preventDefault();
        setError('');
        try {
            await register(formData);
            setStep(2);
        } catch (err) {
            setError(err.response?.data?.message || 'Registration failed');
        }
    };

    const handleVerifyOtp = async (e) => {
        e.preventDefault();
        setError('');
        try {
            const { data } = await verifyOtp({ email: formData.email, otp });
            sessionStorage.setItem('userInfo', JSON.stringify(data));
            sessionStorage.setItem('token', JSON.stringify(data.token));

            if (data.role === 'farmer') {
                navigate('/dashboard');
            } else {
                navigate('/products');
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Verification failed');
        }
    };

    return (
        <div className="flex flex-col items-center justify-center py-12 px-4 sm:px-6 lg:px-8 min-h-screen bg-gray-50">
            <div className="max-w-md w-full space-y-8 bg-white p-10 rounded-xl shadow-lg">
                <div>
                    <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
                        {step === 1 ? 'Create your account' : 'Verify Email'}
                    </h2>
                    {error && <div className="mt-2 text-center text-sm text-red-600 bg-red-100 p-2 rounded">{error}</div>}
                </div>

                {step === 1 ? (
                    <form className="mt-8 space-y-5" onSubmit={handleRegister}>
                        <div className="space-y-4">
                            <div>
                                <label className="block text-gray-700 text-sm font-bold mb-1">Full Name</label>
                                <input name="name" type="text" required className="appearance-none block w-full px-4 py-3 border border-gray-300 placeholder-gray-400 text-gray-900 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition duration-200" placeholder="e.g. John Doe" onChange={handleChange} />
                            </div>
                            <div>
                                <label className="block text-gray-700 text-sm font-bold mb-1">Phone Number</label>
                                <input name="phone" type="text" required className="appearance-none block w-full px-4 py-3 border border-gray-300 placeholder-gray-400 text-gray-900 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition duration-200" placeholder="e.g. +91 98765 43210" onChange={handleChange} />
                            </div>
                            <div>
                                <label className="block text-gray-700 text-sm font-bold mb-1">Location / Address</label>
                                <input name="address" type="text" required className="appearance-none block w-full px-4 py-3 border border-gray-300 placeholder-gray-400 text-gray-900 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition duration-200" placeholder="City, State" onChange={handleChange} />
                            </div>
                            <div>
                                <label className="block text-gray-700 text-sm font-bold mb-1">District</label>
                                <select 
                                    name="district" 
                                    required 
                                    className="appearance-none block w-full px-4 py-3 border border-gray-300 bg-white text-gray-900 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition duration-200" 
                                    value={formData.district}
                                    onChange={handleChange}
                                >
                                    <option value="" disabled>Select District</option>
                                    {tamilNaduDistricts.map(d => (
                                        <option key={d} value={d}>{d}</option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="block text-gray-700 text-sm font-bold mb-1">Email address</label>
                                <input name="email" type="email" required className="appearance-none block w-full px-4 py-3 border border-gray-300 placeholder-gray-400 text-gray-900 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition duration-200" placeholder="you@example.com" onChange={handleChange} />
                            </div>
                            <div>
                                <label className="block text-gray-700 text-sm font-bold mb-1">Password</label>
                                <input name="password" type="password" required className="appearance-none block w-full px-4 py-3 border border-gray-300 placeholder-gray-400 text-gray-900 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition duration-200" placeholder="••••••••" onChange={handleChange} />
                            </div>

                            <div className="pt-2">
                                <label className="block text-gray-700 text-sm font-bold mb-3">I want to register as a:</label>
                                <div className="grid grid-cols-2 gap-4">
                                    <label className={`cursor-pointer rounded-lg border-2 p-4 flex flex-col items-center justify-center transition duration-200 ${formData.role === 'buyer' ? 'border-primary-500 bg-primary-50' : 'border-gray-200 hover:border-primary-200'}`}>
                                        <input
                                            type="radio"
                                            name="role"
                                            value="buyer"
                                            checked={formData.role === 'buyer'}
                                            onChange={handleChange}
                                            className="sr-only"
                                        />
                                        <span className={`font-bold ${formData.role === 'buyer' ? 'text-primary-700' : 'text-gray-600'}`}>Consumer</span>
                                        <span className="text-xs text-gray-500 mt-1">Buy Products</span>
                                    </label>
                                    <label className={`cursor-pointer rounded-lg border-2 p-4 flex flex-col items-center justify-center transition duration-200 ${formData.role === 'farmer' ? 'border-primary-500 bg-primary-50' : 'border-gray-200 hover:border-primary-200'}`}>
                                        <input
                                            type="radio"
                                            name="role"
                                            value="farmer"
                                            checked={formData.role === 'farmer'}
                                            onChange={handleChange}
                                            className="sr-only"
                                        />
                                        <span className={`font-bold ${formData.role === 'farmer' ? 'text-primary-700' : 'text-gray-600'}`}>Farmer</span>
                                        <span className="text-xs text-gray-500 mt-1">Sell Products</span>
                                    </label>
                                </div>
                            </div>
                        </div>

                        <div>
                            <button type="submit" className="group relative w-full flex justify-center py-3 px-4 border border-transparent text-sm font-bold rounded-lg text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 shadow-md hover:shadow-lg transition duration-200 uppercase tracking-wide">
                                Create Account & Send OTP
                            </button>
                        </div>
                    </form>
                ) : (
                    <form className="mt-8 space-y-6" onSubmit={handleVerifyOtp}>
                        <div className="bg-primary-50 p-6 rounded-lg border border-primary-100 text-center">
                            <p className="text-sm text-gray-600 mb-4">
                                We've sent a verification code to <br />
                                <span className="font-bold text-gray-800">{formData.email}</span>
                            </p>

                            <div className="mb-4">
                                <label className="block text-gray-700 text-xs font-bold uppercase tracking-wide mb-2">Verification Code</label>
                                <input
                                    name="otp"
                                    type="text"
                                    value={otp}
                                    autoComplete="one-time-code"
                                    required
                                    className="appearance-none block w-full px-4 py-3 text-center text-2xl tracking-widest border border-gray-300 placeholder-gray-400 text-gray-900 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition duration-200"
                                    placeholder="• • • • • •"
                                    maxLength="6"
                                    onChange={(e) => setOtp(e.target.value)}
                                />
                                <p className="text-xs text-primary-600 mt-2 font-medium">Check the server console for the code (Simulation)</p>
                            </div>
                        </div>

                        <div>
                            <button type="submit" className="group relative w-full flex justify-center py-3 px-4 border border-transparent text-sm font-bold rounded-lg text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 shadow-md hover:shadow-lg transition duration-200 uppercase tracking-wide">
                                Verify & Access Dashboard
                            </button>
                            <button
                                type="button"
                                onClick={() => setStep(1)}
                                className="mt-4 w-full text-center text-sm text-gray-500 hover:text-gray-700 font-medium"
                            >
                                Change Email / Go Back
                            </button>
                        </div>
                    </form>
                )}

                <p className="mt-4 text-center text-sm text-gray-600">
                    Already have an account?{' '}
                    <Link to="/login" className="font-medium text-primary-600 hover:text-primary-500">
                        Login here
                    </Link>
                </p>
            </div>
        </div>
    );
};

export default Register;
