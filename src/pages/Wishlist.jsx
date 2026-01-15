import React from 'react';
import { useWishlist } from '../context/WishlistContext';
import { useCart } from '../context/CartContext';
import { Link } from 'react-router-dom';
import { ShoppingBag, Trash2 } from 'lucide-react';

const Wishlist = () => {
    const { wishlist, removeFromWishlist } = useWishlist();
    const { addToCart } = useCart();

    const handleMoveToCart = (product) => {
        addToCart(product, 1, 'M'); // Default to Medium for quick add
        removeFromWishlist(product.id);
    };

    if (wishlist.length === 0) {
        return (
            <div className="min-h-screen pt-32 px-4 flex flex-col items-center justify-center bg-gray-50 text-center">
                <div className="bg-white p-8 rounded-full mb-6 shadow-sm">
                    <span className="text-4xl">💔</span>
                </div>
                <h2 className="text-3xl font-bold text-gray-900 mb-4">Your Wishlist is Empty</h2>
                <p className="text-gray-600 mb-8 max-w-md">
                    Seems like you haven't found anything you like yet. Explore our collections and save your favorites!
                </p>
                <Link
                    to="/collections"
                    className="bg-black text-white px-8 py-3 rounded-full font-semibold hover:bg-gray-800 transition"
                >
                    Explore Collections
                </Link>
            </div>
        );
    }

    return (
        <div className="min-h-screen pt-32 px-4 sm:px-6 lg:px-8 bg-gray-50 pb-20">
            <div className="max-w-7xl mx-auto">
                <header className="mb-12 text-center">
                    <h1 className="text-4xl font-serif font-bold text-gray-900 mb-4">My Wishlist</h1>
                    <p className="text-gray-600">{wishlist.length} Items saved for later</p>
                </header>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                    {wishlist.map((product) => (
                        <div key={product.id} className="bg-white rounded-xl shadow-sm hover:shadow-md transition-shadow duration-300 overflow-hidden group">
                            <div className="relative aspect-[3/4] overflow-hidden bg-gray-100">
                                <img
                                    src={product.image}
                                    alt={product.name}
                                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                />
                                <button
                                    onClick={() => removeFromWishlist(product.id)}
                                    className="absolute top-4 right-4 bg-white/90 backdrop-blur p-2 rounded-full text-red-500 hover:bg-red-50 transition-colors"
                                    title="Remove from Wishlist"
                                >
                                    <Trash2 size={18} />
                                </button>
                            </div>

                            <div className="p-6">
                                <div className="mb-4">
                                    <p className="text-xs text-gray-400 mb-1">{product.category}</p>
                                    <Link to={`/product/${product.id}`}>
                                        <h3 className="text-lg font-bold text-gray-900 group-hover:text-indigo-600 transition-colors truncate">
                                            {product.name}
                                        </h3>
                                    </Link>
                                    <p className="text-gray-900 font-medium mt-1">${product.price}</p>
                                </div>

                                <button
                                    onClick={() => handleMoveToCart(product)}
                                    className="w-full bg-black text-white py-3 rounded-lg font-semibold text-sm hover:bg-gray-800 transition-colors flex items-center justify-center space-x-2"
                                >
                                    <ShoppingBag size={16} />
                                    <span>Move to Cart</span>
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default Wishlist;
