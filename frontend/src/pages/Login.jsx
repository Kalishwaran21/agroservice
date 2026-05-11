import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AuthForm from '../components/AuthForm';
import { login } from '../services/api';

const Login = () => {
    const navigate = useNavigate();
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleLogin = async (formData) => {
        setLoading(true);
        setError('');
        try {
            const { data } = await login(formData);
            sessionStorage.setItem('userInfo', JSON.stringify(data));
            sessionStorage.setItem('token', JSON.stringify(data.token));

            // Redirect based on role
            if (data.role === 'farmer') {
                navigate('/dashboard');
            } else if (data.role === 'admin') {
                navigate('/admin');
            } else if (data.role === 'delivery' || data.role === 'delivery-head') {
                navigate('/delivery/dashboard');
            } else {
                navigate('/consumer-dashboard');
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Login failed');
        } finally {
            setLoading(false);
        }
    };


    return (
        <AuthForm
            title="Welcome Back"
            buttonText="Sign In"
            onSubmit={handleLogin}
            error={error}
            loading={loading}
            extraFields={
                <div className="flex justify-start w-full">
                    <Link to="/forgot-password" className="text-sm font-medium text-primary-600 hover:text-primary-500">
                        Forgot password?
                    </Link>
                </div>
            }
            footer={
                <div className="w-full">
                    <p className="mt-4 text-center text-sm text-gray-600">
                        Don't have an account?{' '}
                        <Link to="/register" className="font-medium text-primary-600 hover:text-primary-500">
                            Register here
                        </Link>
                    </p>
                </div>
            }
        />
    );
};

export default Login;
