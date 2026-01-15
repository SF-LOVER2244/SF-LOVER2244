import React from 'react';
import { motion } from 'framer-motion';
import { Plus, Heart } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useWishlist } from '../context/WishlistContext';

const ProductCard = ({ product }) => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const { toggleWishlist, isInWishlist } = useWishlist();

    const isSaved = isInWishlist(product.id);

    const handleQuickAdd = (e) => {
        e.preventDefault();
        e.stopPropagation();

        if (user) {
            alert(`Added ${product.name} to cart!`);
        } else {
            navigate('/signup');
        }
    };

    const handleWishlistToggle = (e) => {
        e.preventDefault();
        e.stopPropagation();
        toggleWishlist(product);
    };

    return (
        <motion.div
            className="group relative"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
        >
            <Link to={`/product/${product.id}`} className="block overflow-hidden relative aspect-[3/4] bg-gray-100">
                {/* Image */}
                <motion.img
                    src={product.image}
                    alt={product.name}
                    className="w-full h-full object-cover"
                    whileHover={{ scale: 1.05 }}
                    transition={{ duration: 0.7, ease: "easeOut" }}
                />

                {/* Hover Overlay */}
                <div className="absolute inset-0 bg-black/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

                {/* Wishlist Button */}
                <motion.button
                    onClick={handleWishlistToggle}
                    className={`absolute top-4 right-4 p-2 rounded-full z-10 ${isSaved ? 'bg-red-50 text-red-500' : 'bg-white/90 text-gray-400 hover:text-red-500'
                        }`}
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    title={isSaved ? "Remove from Wishlist" : "Add to Wishlist"}
                >
                    <Heart className={`w-5 h-5 ${isSaved ? 'fill-current' : ''}`} />
                </motion.button>

                {/* Quick Add Button */}
                <motion.button
                    onClick={handleQuickAdd}
                    className="absolute bottom-4 right-4 bg-white p-3 rounded-full shadow-lg translate-y-10 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300 z-10 text-primary"
                    initial={{ y: 20, opacity: 0 }}
                    whileHover={{ scale: 1.1, backgroundColor: "#000", color: "#fff" }}
                    whileTap={{ scale: 0.9 }}
                    title={user ? "Quick Add" : "Login to Add"}
                >
                    <Plus className="w-5 h-5" />
                </motion.button>
            </Link>

            <div className="mt-4 flex justify-between items-start">
                <div>
                    <h3 className="text-sm font-medium text-gray-900 group-hover:text-accent transition-colors">
                        <Link to={`/product/${product.id}`}>{product.name}</Link>
                    </h3>
                    <p className="mt-1 text-xs text-gray-500">{product.category}</p>
                </div>
                <p className="text-sm font-medium text-gray-900">${product.price}</p>
            </div>
        </motion.div >
    );
};

export default ProductCard;
