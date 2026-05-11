import React from 'react';
import { FaLeaf, FaTwitter, FaFacebookF, FaInstagram, FaLinkedinIn } from 'react-icons/fa';
import { Link } from 'react-router-dom';

const Footer = () => {
    const user = JSON.parse(sessionStorage.getItem('userInfo'));
    const isDelivery = user && (user.role === 'delivery' || user.role === 'delivery-head');

    return (
        <footer className="bg-gray-900 text-white pt-20 pb-10 mt-auto">
            <div className="container mx-auto px-6">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-16">
                    <div className="col-span-1 md:col-span-1">
                        <div className="flex items-center mb-6">
                            <FaLeaf className="text-primary-500 text-2xl mr-2" />
                            <span className="font-extrabold text-2xl tracking-tight">Agro<span className="text-primary-500">Services</span></span>
                        </div>
                        <p className="text-gray-400 leading-relaxed mb-6">
                            Connecting farmers directly with consumers for a sustainable, fair, and fresh future.
                        </p>
                        <div className="flex space-x-4">
                            <SocialIcon icon={<FaTwitter />} />
                            <SocialIcon icon={<FaFacebookF />} />
                            <SocialIcon icon={<FaInstagram />} />
                            <SocialIcon icon={<FaLinkedinIn />} />
                        </div>
                    </div>

                    <div>
                        <h4 className="text-lg font-bold mb-6">Quick Links</h4>
                        <ul className="space-y-4 text-gray-400">
                            {!isDelivery && (
                                <>
                                    <li><Link to="/" className="hover:text-primary-500 transition">Home</Link></li>
                                    <li><Link to="/products" className="hover:text-primary-500 transition">Marketplace</Link></li>
                                </>
                            )}
                            <li><Link to="/register" className="hover:text-primary-500 transition">Join Us</Link></li>
                            <li><a href="#" className="hover:text-primary-500 transition">About Us</a></li>
                        </ul>
                    </div>

                    <div>
                        <h4 className="text-lg font-bold mb-6">Support</h4>
                        <ul className="space-y-4 text-gray-400">
                            <li><a href="#" className="hover:text-primary-500 transition">Help Center</a></li>
                            <li><a href="#" className="hover:text-primary-500 transition">Terms of Service</a></li>
                            <li><a href="#" className="hover:text-primary-500 transition">Privacy Policy</a></li>
                            <li><a href="#" className="hover:text-primary-500 transition">Contact Us</a></li>
                        </ul>
                    </div>

                    <div>
                        <h4 className="text-lg font-bold mb-6">Newsletter</h4>
                        <p className="text-gray-400 mb-4">Subscribe to our newsletter for the latest updates and offers.</p>
                        <div className="flex">
                            <input type="email" placeholder="Your Email" className="bg-gray-800 text-white px-4 py-3 rounded-l-lg focus:outline-none focus:ring-1 focus:ring-primary-500 w-full" />
                            <button className="bg-primary-600 px-6 rounded-r-lg font-bold hover:bg-primary-500 transition">Go</button>
                        </div>
                    </div>
                </div>

                <div className="border-t border-gray-800 pt-8 flex flex-col md:flex-row justify-between items-center">
                    <p className="text-gray-500 text-sm mb-4 md:mb-0">&copy; {new Date().getFullYear()} AgroServices. All rights reserved.</p>
                    <p className="text-gray-500 text-sm">Designed for Impact.</p>
                </div>
            </div>
        </footer>
    );
};

const SocialIcon = ({ icon }) => (
    <a href="#" className="bg-gray-800 p-3 rounded-full hover:bg-primary-600 transition duration-300 text-white">
        {icon}
    </a>
);

export default Footer;
