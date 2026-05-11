import React from 'react';
import Navbar from './Navbar';
import Footer from './Footer';

import AIChatBot from './AIChatBot';

const Layout = ({ children }) => {
    const user = JSON.parse(sessionStorage.getItem('userInfo'));
    
    // Hide chat for delivery staff, managers, and system admins
    const shouldHideChat = user && ['delivery', 'delivery-head', 'admin'].includes(user.role);

    return (
        <div className="min-h-screen flex flex-col bg-gray-50 font-sans">
            <Navbar />
            <div className="flex-grow">
                {children}
            </div>
            <Footer />
            {!shouldHideChat && <AIChatBot />}
        </div>
    );
};

export default Layout;
