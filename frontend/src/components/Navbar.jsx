import React, { useState, useEffect, useContext } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { FaLeaf, FaShoppingCart, FaUser, FaBars, FaTimes } from 'react-icons/fa';
import { useChat } from '../context/ChatContext';
import { CartContext } from '../context/CartContext';

const Navbar = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { openChat } = useChat();
    const { cartItems, hasNewItems, markCartAsSeen } = useContext(CartContext);
    const user = JSON.parse(sessionStorage.getItem('userInfo'));
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    useEffect(() => {
        if (location.pathname === '/cart') {
            markCartAsSeen();
        }
    }, [location.pathname]);

    const totalItems = cartItems.reduce((acc, item) => acc + item.qty, 0);

    const logoutHandler = () => {
        sessionStorage.removeItem('userInfo');
        sessionStorage.removeItem('token');
        navigate('/login');
    };

    const isDelivery = user && (user.role === 'delivery' || user.role === 'delivery-head');

    let navLinks = [];

    if (!isDelivery) {
        navLinks = [
            { name: 'Home', path: '/' },
            { name: 'E-Shop', path: '/products' },
            { name: 'Weather', path: '/weather' },
            { name: 'Farm Map', path: '/map' },
            { name: 'Schemes', path: '/schemes' },
            { name: 'Machinery Rentals', path: '/machinery-rentals' },
            { name: 'AI Chat', path: '#' },
        ];
        
        if (user) {
            if (user.role === 'buyer') navLinks.push({ name: 'Dashboard', path: '/consumer-dashboard' });
            if (user.role === 'farmer') navLinks.push({ name: 'Dashboard', path: '/dashboard' });
            if (user.role === 'admin') navLinks.push({ name: 'Admin', path: '/admin' });
        }
    }

    return (
        <nav className="bg-white border-b border-gray-100 py-4 sticky top-0 z-50">
            <div className="container mx-auto px-2">
                <div className="flex justify-between items-center h-12">

                    {/* Logo with Reference Style */}
                    <div className="flex items-center cursor-pointer" onClick={() => navigate('/')}>
                        <FaLeaf className="text-primary-600 text-2xl mr-1.5" />
                        <div className="flex flex-col">
                            <span className="font-bold text-lg text-gray-800 leading-none">AGRO SERVICES</span>
                        </div>
                    </div>

                    {/* Desktop Nav - Centered & Clean */}
                    <div className="hidden lg:flex space-x-8 items-center">
                        {navLinks.map(link => (
                            link.name === 'AI Chat' ? (
                                <button
                                    key={link.name}
                                    onClick={openChat}
                                    className="text-sm font-semibold text-gray-600 hover:text-primary-600 transition duration-300"
                                >
                                    {link.name}
                                </button>
                            ) : (
                                <Link
                                    key={link.name}
                                    to={link.path}
                                    className={`text-sm font-semibold transition duration-300 ${location.pathname === link.path ? 'text-primary-600' : 'text-gray-600 hover:text-primary-600'
                                        }`}
                                >
                                    {link.name}
                                </Link>
                            )
                        ))}
                    </div>

                    {/* Desktop Right - Icons */}
                    <div className="hidden lg:flex items-center space-x-6">
                        {!isDelivery && (
                            <Link to="/cart" className="relative group p-2 hover:bg-gray-100 rounded-full transition">
                                <FaShoppingCart className="text-gray-600 group-hover:text-primary-600 text-lg" />
                                {totalItems > 0 && hasNewItems && (
                                    <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold w-5 h-5 flex items-center justify-center rounded-full border-2 border-white">
                                        {totalItems}
                                    </span>
                                )}
                            </Link>
                        )}

                        {user ? (
                            <div className="flex items-center space-x-3 bg-gray-50 px-3 py-1.5 rounded-full border border-gray-200">
                                <FaUser className="text-gray-500" />
                                <span className="text-sm font-bold text-gray-700">{user.name}</span>
                                <button onClick={logoutHandler} className="text-xs text-red-500 hover:underline font-bold ml-2">
                                    Logout
                                </button>
                            </div>
                        ) : (
                            <div className="flex items-center space-x-3">
                                <Link to="/login" className="text-gray-600 font-bold hover:text-primary-600 transition">Login</Link>
                                <Link to="/register" className="px-5 py-2 bg-primary-600 text-white rounded-lg font-bold shadow-md hover:bg-primary-700 transition transform hover:-translate-y-0.5">
                                    Register
                                </Link>
                            </div>
                        )}
                    </div>

                    {/* Mobile Menu Button */}
                    <div className="lg:hidden flex items-center">
                        <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="text-2xl text-gray-600 hover:text-primary-600">
                            {mobileMenuOpen ? <FaTimes /> : <FaBars />}
                        </button>
                    </div>
                </div>

                {/* Mobile Menu */}
                {mobileMenuOpen && (
                    <div className="lg:hidden absolute top-full left-0 w-full bg-white shadow-xl py-4 px-6 flex flex-col space-y-4 border-t border-gray-100">
                        {navLinks.map(link => (
                            link.name === 'AI Chat' ? (
                                <button
                                    key={link.name}
                                    onClick={() => {
                                        openChat();
                                        setMobileMenuOpen(false);
                                    }}
                                    className="text-left text-base font-semibold text-gray-800 hover:text-primary-600"
                                >
                                    {link.name}
                                </button>
                            ) : (
                                <Link key={link.name} to={link.path} onClick={() => setMobileMenuOpen(false)} className="text-base font-semibold text-gray-800 hover:text-primary-600">
                                    {link.name}
                                </Link>
                            )
                        ))}

                        {!isDelivery && (
                            <Link to="/cart" onClick={() => setMobileMenuOpen(false)} className="flex items-center justify-between font-semibold text-gray-800 hover:text-primary-600">
                                <div className="flex items-center">
                                    <FaShoppingCart className="mr-3" /> Cart
                                </div>
                                {totalItems > 0 && hasNewItems && (
                                    <span className="bg-red-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">
                                        {totalItems}
                                    </span>
                                )}
                            </Link>
                        )}

                        {user ? (
                            <button onClick={() => { logoutHandler(); setMobileMenuOpen(false); }} className="text-left font-semibold text-red-500">
                                Logout ({user.name})
                            </button>
                        ) : (
                            <div className="flex space-x-4 pt-2">
                                <Link to="/login" onClick={() => setMobileMenuOpen(false)} className="flex-1 text-center py-2 border border-gray-300 rounded-lg font-bold text-gray-700">Login</Link>
                                <Link to="/register" onClick={() => setMobileMenuOpen(false)} className="flex-1 text-center py-2 bg-primary-600 text-white rounded-lg font-bold">Register</Link>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </nav>
    );
};

export default Navbar;
