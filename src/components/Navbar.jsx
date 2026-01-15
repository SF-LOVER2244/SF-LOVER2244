import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, Search, User, Menu, X, Heart } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import SearchOverlay from './SearchOverlay';

const Navbar = () => {
    const [isScrolled, setIsScrolled] = useState(false);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [isSearchOpen, setIsSearchOpen] = useState(false);
    const { user, logout } = useAuth();
    const { getCartCount } = useCart();
    const { getWishlistCount } = useWishlist();

    useEffect(() => {
        const handleScroll = () => {
            setIsScrolled(window.scrollY > 50);
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    return (
        <>
            <SearchOverlay isOpen={isSearchOpen} onClose={() => setIsSearchOpen(false)} />

            <nav
                className={`fixed top-0 left-0 w-full z-50 transition-all duration-300 ${isScrolled ? 'bg-white/80 backdrop-blur-md shadow-sm py-4' : 'bg-transparent py-6'
                    }`}
            >
                <div className="container mx-auto px-6 flex items-center justify-between">
                    {/* Logo */}
                    <Link to="/" className="text-2xl font-serif font-bold tracking-tighter">
                        LuxeThread
                    </Link>

                    {/* Desktop Links */}
                    <div className="hidden md:flex items-center space-x-8">
                        <Link to="/" className="text-sm font-medium hover:text-accent transition-colors">Home</Link>
                        <Link to="/collections" className="text-sm font-medium hover:text-accent transition-colors">Collections</Link>
                        <Link to="/custom-design" className="text-sm font-medium hover:text-accent transition-colors">Custom Design</Link>
                        <Link to="/about" className="text-sm font-medium hover:text-accent transition-colors">About</Link>
                        {user?.role === 'admin' && (
                            <Link to="/admin" className="text-sm font-medium text-red-500 hover:text-red-700 transition-colors">Admin Dashboard</Link>
                        )}
                    </div>

                    {/* Icons */}
                    <div className="flex items-center space-x-6">
                        <button
                            onClick={() => setIsSearchOpen(true)}
                            className="hover:text-accent transition-colors"
                        >
                            <Search className="w-5 h-5" />
                        </button>

                        <Link to="/wishlist" className="relative hover:text-accent transition-colors">
                            <Heart className="w-5 h-5" />
                            {getWishlistCount() > 0 && (
                                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center">
                                    {getWishlistCount()}
                                </span>
                            )}
                        </Link>

                        <div className="relative group">
                            <Link to={user ? "/profile" : "/login"} className="hover:text-accent transition-colors">
                                <User className="w-5 h-5" />
                            </Link>
                            {user && (
                                <div className="absolute right-0 top-full pt-2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none group-hover:pointer-events-auto">
                                    <div className="bg-white shadow-lg p-3 rounded-md min-w-[150px] border border-gray-100">
                                        <p className="text-xs text-gray-400 mb-2 truncate">{user.email}</p>
                                        <Link to="/profile" className="block text-sm text-gray-700 hover:text-black mb-1">Profile</Link>
                                        <button onClick={logout} className="text-sm text-red-500 hover:text-red-700 w-full text-left">Logout</button>
                                    </div>
                                </div>
                            )}
                        </div>
                        <Link to="/cart" className="relative hover:text-accent transition-colors">
                            <ShoppingBag className="w-5 h-5" />
                            {getCartCount() > 0 && (
                                <span className="absolute -top-1 -right-1 bg-accent text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center">
                                    {getCartCount()}
                                </span>
                            )}
                        </Link>
                        <button
                            className="md:hidden hover:text-accent transition-colors"
                            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                        >
                            {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                        </button>
                    </div>
                </div>

                {/* Mobile Menu */}
                <AnimatePresence>
                    {isMobileMenuOpen && (
                        <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            className="md:hidden bg-white border-t"
                        >
                            <div className="flex flex-col px-6 py-4 space-y-4">
                                <Link to="/" className="text-lg font-medium" onClick={() => setIsMobileMenuOpen(false)}>Home</Link>
                                <Link to="/collections" className="text-lg font-medium" onClick={() => setIsMobileMenuOpen(false)}>Collections</Link>
                                <Link to="/about" className="text-lg font-medium" onClick={() => setIsMobileMenuOpen(false)}>About</Link>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </nav>
        </>
    );
};

export default Navbar;
