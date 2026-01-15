import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, X, TrendingUp, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useProducts } from '../context/ProductContext';
import { useAlgorithm } from '../0algos/AlgorithmContext';

const SearchOverlay = ({ isOpen, onClose }) => {
    const [query, setQuery] = useState('');
    const [results, setResults] = useState([]);
    const { products } = useProducts();
    const { trends } = useAlgorithm();
    const navigate = useNavigate();
    const inputRef = useRef(null);

    // Focus input when opened
    useEffect(() => {
        if (isOpen && inputRef.current) {
            setTimeout(() => inputRef.current.focus(), 100);
        }
    }, [isOpen]);

    // Close on Escape
    useEffect(() => {
        const handleEsc = (e) => {
            if (e.key === 'Escape') onClose();
        };
        window.addEventListener('keydown', handleEsc);
        return () => window.removeEventListener('keydown', handleEsc);
    }, [onClose]);

    // Filter Logic
    useEffect(() => {
        if (!query.trim()) {
            setResults([]);
            return;
        }

        const lowerQuery = query.toLowerCase();
        const filtered = products.filter(p =>
            p.name.toLowerCase().includes(lowerQuery) ||
            p.category.toLowerCase().includes(lowerQuery)
        ).slice(0, 5); // Limit to top 5 for preview

        setResults(filtered);
    }, [query, products]);

    const handleResultClick = (id) => {
        navigate(`/product/${id}`);
        onClose();
        setQuery('');
    };

    const handleSearchSubmit = (e) => {
        e.preventDefault();
        if (query.trim()) {
            navigate(`/search?q=${encodeURIComponent(query)}`);
            onClose();
            setQuery('');
        }
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="fixed inset-0 z-[100] bg-white/95 backdrop-blur-xl"
                >
                    <div className="container mx-auto px-6 pt-8">
                        {/* Header / Input */}
                        <div className="flex items-center justify-between mb-12">
                            <span className="text-xl font-bold tracking-tight">Search</span>
                            <button
                                onClick={onClose}
                                className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                            >
                                <X className="w-6 h-6" />
                            </button>
                        </div>

                        <form onSubmit={handleSearchSubmit} className="relative max-w-3xl mx-auto mb-16">
                            <Search className="absolute left-0 top-1/2 -translate-y-1/2 w-8 h-8 text-gray-300" />
                            <input
                                ref={inputRef}
                                type="text"
                                value={query}
                                onChange={(e) => setQuery(e.target.value)}
                                placeholder="Search for styles, collections, or keywords..."
                                className="w-full text-4xl font-serif font-bold bg-transparent border-b-2 border-gray-200 py-4 pl-12 pr-4 focus:outline-none focus:border-black transition-colors placeholder:text-gray-200"
                            />
                        </form>

                        {/* Results or Trends */}
                        <div className="max-w-3xl mx-auto">
                            {query ? (
                                <div className="space-y-2">
                                    {results.length > 0 ? (
                                        <>
                                            {results.map(product => (
                                                <motion.div
                                                    key={product.id}
                                                    initial={{ opacity: 0, y: 10 }}
                                                    animate={{ opacity: 1, y: 0 }}
                                                    onClick={() => handleResultClick(product.id)}
                                                    className="flex items-center p-4 hover:bg-gray-50 rounded-xl cursor-pointer group transition-colors"
                                                >
                                                    <img src={product.image} alt={product.name} className="w-12 h-16 object-cover rounded bg-gray-200 mr-6" />
                                                    <div className="flex-1">
                                                        <h4 className="text-lg font-medium group-hover:text-indigo-600 transition-colors">{product.name}</h4>
                                                        <p className="text-sm text-gray-500">{product.category}</p>
                                                    </div>
                                                    <ArrowRight className="w-5 h-5 text-gray-300 group-hover:text-black" />
                                                </motion.div>
                                            ))}
                                            <button
                                                onClick={handleSearchSubmit}
                                                className="w-full py-4 text-center text-sm font-semibold text-gray-500 hover:text-black hover:bg-gray-50 rounded-xl transition-colors"
                                            >
                                                View all results for "{query}"
                                            </button>
                                        </>
                                    ) : (
                                        <div className="text-center py-12 text-gray-400">
                                            No products found for "{query}"
                                        </div>
                                    )}
                                </div>
                            ) : (
                                <div>
                                    <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-6 flex items-center">
                                        <TrendingUp className="w-4 h-4 mr-2" /> Trending Now
                                    </h3>
                                    <div className="flex flex-wrap gap-3">
                                        {trends.map((trend, i) => (
                                            <button
                                                key={i}
                                                onClick={() => setQuery(trend.keyword)}
                                                className="px-4 py-2 bg-gray-50 hover:bg-black hover:text-white rounded-full text-sm font-medium transition-all duration-300"
                                            >
                                                {trend.keyword}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    );
};

export default SearchOverlay;
