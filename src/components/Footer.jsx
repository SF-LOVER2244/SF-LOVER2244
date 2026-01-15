import React from 'react';
import { Facebook, Instagram, Twitter } from 'lucide-react';

const Footer = () => {
    return (
        <footer className="bg-black text-white pt-24 pb-12 border-t border-white/10">
            <div className="container mx-auto px-6">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-20">
                    {/* Brand */}
                    <div className="col-span-1 md:col-span-1">
                        <h2 className="text-3xl font-serif font-bold mb-6 tracking-tight">LuxeThread</h2>
                        <p className="text-gray-400 text-sm leading-relaxed max-w-xs">
                            Redefining luxury for the modern era. Sustainable materials, timeless designs, and unparalleled quality crafted for the discerning individual.
                        </p>
                    </div>

                    {/* Links */}
                    <div>
                        <h3 className="text-xs font-bold uppercase tracking-[0.2em] mb-8 text-gray-500">Shop</h3>
                        <ul className="space-y-4 text-sm text-gray-300">
                            <li><a href="#" className="hover:text-white transition-colors duration-300">New Arrivals</a></li>
                            <li><a href="#" className="hover:text-white transition-colors duration-300">Bestsellers</a></li>
                            <li><a href="#" className="hover:text-white transition-colors duration-300">Men's Collection</a></li>
                            <li><a href="#" className="hover:text-white transition-colors duration-300">Women's Collection</a></li>
                        </ul>
                    </div>

                    <div>
                        <h3 className="text-xs font-bold uppercase tracking-[0.2em] mb-8 text-gray-500">Support</h3>
                        <ul className="space-y-4 text-sm text-gray-300">
                            <li><a href="#" className="hover:text-white transition-colors duration-300">Contact Us</a></li>
                            <li><a href="#" className="hover:text-white transition-colors duration-300">Shipping & Returns</a></li>
                            <li><a href="#" className="hover:text-white transition-colors duration-300">FAQ</a></li>
                            <li><a href="#" className="hover:text-white transition-colors duration-300">Size Guide</a></li>
                        </ul>
                    </div>

                    {/* Newsletter */}
                    <div>
                        <h3 className="text-xs font-bold uppercase tracking-[0.2em] mb-8 text-gray-500">Stay Connected</h3>
                        <p className="text-gray-400 text-sm mb-6">Subscribe to our newsletter for exclusive offers and updates.</p>
                        <form className="flex flex-col space-y-4">
                            <input
                                type="email"
                                placeholder="Your email address"
                                className="bg-transparent border-b border-white/30 py-2 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-white transition-colors"
                            />
                            <button type="submit" className="text-xs font-bold uppercase tracking-widest text-left hover:text-gray-300 transition-colors">
                                Subscribe
                            </button>
                        </form>
                        <div className="flex space-x-6 mt-10">
                            <a href="#" className="text-gray-500 hover:text-white transition-colors duration-300"><Instagram className="w-5 h-5" /></a>
                            <a href="#" className="text-gray-500 hover:text-white transition-colors duration-300"><Facebook className="w-5 h-5" /></a>
                            <a href="#" className="text-gray-500 hover:text-white transition-colors duration-300"><Twitter className="w-5 h-5" /></a>
                        </div>
                    </div>
                </div>

                <div className="border-t border-white/10 pt-8 flex flex-col md:flex-row justify-between items-center text-xs text-gray-600">
                    <p>&copy; 2024 LuxeThread. All rights reserved.</p>
                    <div className="flex space-x-6 mt-4 md:mt-0">
                        <a href="#" className="hover:text-white transition-colors duration-300">Privacy Policy</a>
                        <a href="#" className="hover:text-white transition-colors duration-300">Terms of Service</a>
                    </div>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
