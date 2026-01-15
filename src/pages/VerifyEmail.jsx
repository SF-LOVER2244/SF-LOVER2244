import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';

const VerifyEmail = () => {
    const [code, setCode] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const { verifyEmail, pendingUser } = useAuth();
    const navigate = useNavigate();

    // For demo: Show the code in console reminder
    useEffect(() => {
        console.log("Check console for the verification code dispatched by AuthContext.");
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            await verifyEmail(code);
            navigate('/');
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-secondary px-6 pt-20">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white p-8 shadow-sm max-w-md w-full text-center"
            >
                <h2 className="text-3xl font-serif font-bold mb-2 text-center">Verify Email</h2>
                <p className="text-center text-gray-500 text-sm mb-8">
                    We have sent a verification code to <strong>{pendingUser?.email}</strong> from <span className="text-primary font-medium">skfareedahamad@gmail.com</span>.
                    <br />
                    <span className="text-xs text-gray-400">(Check Browser Console for Code)</span>
                </p>

                {error && <div className="bg-red-50 text-red-500 text-sm p-3 mb-4">{error}</div>}

                <form onSubmit={handleSubmit} className="space-y-6">
                    <input
                        type="text"
                        required
                        placeholder="Enter 6-digit code"
                        className="w-full border p-3 text-center text-lg tracking-widest focus:outline-none focus:border-black transition-colors"
                        value={code}
                        onChange={(e) => setCode(e.target.value)}
                        maxLength={6}
                    />

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-primary text-white py-3 uppercase tracking-wider text-sm font-semibold hover:bg-black/90 transition-colors disabled:opacity-50"
                    >
                        {loading ? 'Verifying...' : 'Verify Email'}
                    </button>
                </form>
            </motion.div>
        </div>
    );
};

export default VerifyEmail;
