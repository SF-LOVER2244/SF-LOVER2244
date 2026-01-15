import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';

const AuthPage = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const { login, signup, signInWithGoogle } = useAuth();

    // Determine initial mode based on URL path
    const [isLogin, setIsLogin] = useState(location.pathname === '/login');

    // Form States
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [name, setName] = useState('');
    const [phone, setPhone] = useState(''); // Added phone field back as it's in the signup method
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    // Update mode if URL changes (e.g. back button)
    useEffect(() => {
        setIsLogin(location.pathname === '/login');
        setError(''); // Clear errors on toggle
    }, [location.pathname]);

    const toggleMode = () => {
        const newMode = !isLogin;
        setIsLogin(newMode);
        // Silent navigation to change URL without full reload effect
        navigate(newMode ? '/login' : '/signup', { replace: true });
        setError('');
    };

    const handleGoogleLogin = async () => {
        setLoading(true);
        setError('');
        try {
            const res = await signInWithGoogle();
            if (res.success) {
                // Redirect to the page they were trying to visit, or home
                const from = location.state?.from?.pathname || '/';
                navigate(from, { replace: true });
            } else {
                setError(res.error || 'Google sign in failed');
            }
        } catch (err) {
            setError(err.message || 'Google sign in failed');
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            if (isLogin) {
                await login(email, password);
                const from = location.state?.from?.pathname || '/';
                navigate(from, { replace: true });
            } else {
                await signup(email, password, name, phone);
                navigate('/'); // Signup usually goes to home or onboarding
            }
        } catch (err) {
            setError(err.message || 'Authentication failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4 py-20 relative overflow-hidden">
            {/* Background Decorative Element */}
            <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0 pointer-events-none">
                <div className="absolute -top-[20%] -right-[10%] w-[50%] h-[50%] bg-secondary/30 rounded-full blur-[100px]" />
                <div className="absolute top-[40%] -left-[10%] w-[40%] h-[40%] bg-primary/5 rounded-full blur-[80px]" />
            </div>

            <motion.div
                layout
                className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden relative z-10"
            >
                {/* Toggle Switch Header */}
                <div className="flex relative border-b border-gray-100">
                    <motion.div
                        className="absolute bottom-0 h-[2px] bg-black z-10"
                        initial={false}
                        animate={{
                            left: isLogin ? '0%' : '50%',
                            width: '50%'
                        }}
                        transition={{ type: "spring", stiffness: 300, damping: 30 }}
                    />

                    <button
                        onClick={() => !isLogin && toggleMode()}
                        className={`flex-1 py-4 text-sm font-semibold tracking-wider uppercase transition-colors ${isLogin ? 'text-black' : 'text-gray-400 hover:text-gray-600'}`}
                    >
                        Log In
                    </button>
                    <button
                        onClick={() => isLogin && toggleMode()}
                        className={`flex-1 py-4 text-sm font-semibold tracking-wider uppercase transition-colors ${!isLogin ? 'text-black' : 'text-gray-400 hover:text-gray-600'}`}
                    >
                        Sign Up
                    </button>
                </div>

                <div className="p-8">
                    <h2 className="text-3xl font-serif font-bold text-center mb-2">
                        {isLogin ? 'Welcome Back' : 'Create Account'}
                    </h2>
                    <p className="text-center text-gray-500 text-sm mb-8">
                        {isLogin ? 'Access your saved items and orders' : 'Join LuxeThread for exclusive access'}
                    </p>

                    <AnimatePresence mode="wait">
                        <motion.div
                            key={isLogin ? 'login' : 'signup'}
                            initial={{ opacity: 0, x: isLogin ? -20 : 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: isLogin ? 20 : -20 }}
                            transition={{ duration: 0.2 }}
                        >
                            {error && (
                                <div className="bg-red-50 text-red-500 text-xs p-3 rounded mb-6 border border-red-100">
                                    {error}
                                </div>
                            )}

                            <form onSubmit={handleSubmit} className="space-y-5">
                                {!isLogin && (
                                    <>
                                        <div>
                                            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Full Name</label>
                                            <input
                                                type="text"
                                                required={!isLogin}
                                                className="w-full bg-gray-50 border border-gray-200 p-3 text-sm focus:outline-none focus:border-black focus:bg-white transition-all rounded-md"
                                                placeholder="Jane Doe"
                                                value={name}
                                                onChange={(e) => setName(e.target.value)}
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Phone Number</label>
                                            <input
                                                type="tel"
                                                className="w-full bg-gray-50 border border-gray-200 p-3 text-sm focus:outline-none focus:border-black focus:bg-white transition-all rounded-md"
                                                placeholder="+1 234 567 890"
                                                value={phone}
                                                onChange={(e) => setPhone(e.target.value)}
                                            />
                                        </div>
                                    </>
                                )}

                                <div>
                                    <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Email Address</label>
                                    <input
                                        type="email"
                                        required
                                        className="w-full bg-gray-50 border border-gray-200 p-3 text-sm focus:outline-none focus:border-black focus:bg-white transition-all rounded-md"
                                        placeholder="name@example.com"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                    />
                                </div>

                                <div>
                                    <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Password</label>
                                    <input
                                        type="password"
                                        required
                                        className="w-full bg-gray-50 border border-gray-200 p-3 text-sm focus:outline-none focus:border-black focus:bg-white transition-all rounded-md"
                                        placeholder="••••••••"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                    />
                                </div>

                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="w-full bg-primary text-white py-3 uppercase tracking-wider text-sm font-semibold hover:bg-black/90 transition-colors rounded-md shadow-sm disabled:opacity-70 disabled:cursor-not-allowed"
                                >
                                    {loading ? 'Please wait...' : (isLogin ? 'Log In' : 'Sign Up')}
                                </button>
                            </form>

                            <div className="my-6 flex items-center justify-center space-x-4">
                                <div className="h-[1px] bg-gray-200 w-full" />
                                <span className="text-gray-400 text-xs uppercase">Or</span>
                                <div className="h-[1px] bg-gray-200 w-full" />
                            </div>

                            <div className="space-y-3">
                                <button
                                    onClick={handleGoogleLogin}
                                    type="button"
                                    disabled={loading}
                                    className="w-full border border-gray-200 py-3 flex items-center justify-center space-x-2 hover:bg-gray-50 transition-colors rounded-md text-sm font-medium text-gray-600 disabled:opacity-50"
                                >
                                    <svg className="w-5 h-5" viewBox="0 0 24 24">
                                        <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                                        <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                                        <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                                        <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                                    </svg>
                                    <span>Continue with Google</span>
                                </button>
                            </div>

                            {isLogin && (
                                <div className="mt-8 text-xs text-center text-gray-400">
                                    <p>Admin: skfareedahamad@gmail.com</p>
                                </div>
                            )}
                        </motion.div>
                    </AnimatePresence>
                </div>
            </motion.div>
        </div>
    );
};

export default AuthPage;
