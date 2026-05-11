import React from 'react';
import { Navigate } from 'react-router-dom';

const ProtectedRoute = ({ children, role, roles, excludeRoles, publicPage }) => {
    const user = JSON.parse(sessionStorage.getItem('userInfo'));

    // If it's a public page and no user is logged in, just show it
    if (publicPage && !user) {
        return children;
    }

    // For non-public pages, require login
    if (!user) {
        return <Navigate to="/login" />;
    }

    // Block specific roles from certain routes
    if (excludeRoles && excludeRoles.includes(user.role)) {
        return <Navigate to="/delivery/dashboard" />;
    }

    const permittedRoles = roles || (role ? [role] : []);

    if (permittedRoles.length > 0 && !permittedRoles.includes(user.role) && user.role !== 'admin') {
        return <Navigate to="/" />;
    }

    return children;
};

export default ProtectedRoute;
