import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { products } from '../data/products';
import { ShoppingBag, Star, Check } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useAlgorithm } from '../0algos/AlgorithmContext';
import { useAnalytics } from '../hooks/useAnalytics'; // Import new hook
import ProductCard from '../components/ProductCard';
import ReviewList from '../components/ReviewList';

const ProductDetail = () => {
    const { id } = useParams();
    const product = products.find(p => p.id === parseInt(id));
    const { user } = useAuth();
    const { addToCart } = useCart();
    const { getRecommendedProducts } = useAlgorithm(); // Kept mainly for recommendations
    const { trackView, trackAddToCart } = useAnalytics(); // Use analytics hook
    const navigate = useNavigate();
    const [selectedSize, setSelectedSize] = useState('M');
    const [addedToCart, setAddedToCart] = useState(false);
    const [recommendations, setRecommendations] = useState([]);

    // Review Stats
    const [reviewStats, setReviewStats] = useState({ count: 0, average: 5 });

    // Effect 1: Handle Navigation & Tracking (Run only when ID/Product changes)
    useEffect(() => {
        window.scrollTo(0, 0);
        if (product) {
            trackView(product);
        }
    }, [product?.id, trackView]);

    // Effect 2: Update Recommendations (Run when Algorithm updates)
    useEffect(() => {
        if (product) {
            const recs = getRecommendedProducts(products)
                .filter(p => p.id !== product.id)
                .slice(0, 4);
            setRecommendations(recs);
        }
    }, [product?.id, getRecommendedProducts]);

    if (!product) {
        return <div className="h-screen flex items-center justify-center">Product not found</div>;
    }

    const handleAddToCart = () => {
        if (user) {
            addToCart(product, 1, selectedSize);
            trackAddToCart(product); // Track add to cart event
            setAddedToCart(true);
            setTimeout(() => setAddedToCart(false), 2000); // Reset after 2 seconds
        } else {
            navigate('/login', { state: { from: `/product/${id}` } });
        }
    }

    const handleBuyNow = () => {
        if (user) {
            addToCart(product, 1, selectedSize);
            trackAddToCart(product); // Track here as well implies intent
            navigate('/checkout');
        } else {
            navigate('/login', { state: { from: `/product/${id}` } });
        }
    }

    return (
        <div className="pt-32 pb-20 container mx-auto px-6">
            <div className="flex flex-col md:flex-row gap-12 mb-24">
                {/* Image - Left */}
                <div className="w-full md:w-1/2">
                    <div className="aspect-[3/4] bg-gray-100 overflow-hidden relative">
                        <img
                            src={product.image}
                            alt={product.name}
                            className="w-full h-full object-cover"
                        />
                    </div>
                </div>

                {/* Details - Right */}
                <div className="w-full md:w-1/2 flex flex-col justify-center">
                    <p className="text-sm text-gray-500 mb-4">{product.category}</p>
                    <h1 className="text-4xl font-serif font-bold mb-4">{product.name}</h1>
                    <p className="text-2xl font-medium mb-6">${product.price}</p>

                    <div className="flex items-center space-x-1 mb-6">
                        {[...Array(5)].map((_, i) => (
                            <Star
                                key={i}
                                className={`w-4 h-4 ${i < Math.round(reviewStats.average) ? 'text-accent fill-current' : 'text-gray-200'}`}
                            />
                        ))}
                        <span className="text-sm text-gray-400 ml-2">({reviewStats.count} reviews)</span>
                    </div>

                    <p className="text-gray-600 leading-relaxed mb-8">
                        Expertly crafted with attention to detail. This piece combines timeless elegance with modern comfort, making it a versatile addition to your wardrobe.
                    </p>

                    <div className="space-y-6">
                        <div>
                            <p className="text-sm font-semibold mb-2">Size: {selectedSize}</p>
                            <div className="flex space-x-3">
                                {['XS', 'S', 'M', 'L', 'XL'].map((size) => (
                                    <button
                                        key={size}
                                        onClick={() => setSelectedSize(size)}
                                        className={`w-10 h-10 border flex items-center justify-center text-sm transition-all ${selectedSize === size ? 'border-black bg-black text-white' : 'border-gray-300 hover:border-black'}`}
                                    >
                                        {size}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="flex flex-col gap-3">
                            <button
                                onClick={handleAddToCart}
                                disabled={addedToCart}
                                className={`w-full py-4 font-semibold uppercase tracking-wider transition-colors flex items-center justify-center space-x-2 ${addedToCart ? 'bg-green-600 text-white' : 'bg-primary text-white hover:bg-black/90'}`}
                            >
                                {addedToCart ? (
                                    <>
                                        <Check className="w-5 h-5" />
                                        <span>Added to Cart</span>
                                    </>
                                ) : (
                                    <>
                                        <ShoppingBag className="w-5 h-5" />
                                        <span>Add to Cart</span>
                                    </>
                                )}
                            </button>
                            <button
                                onClick={handleBuyNow}
                                className="w-full bg-white border border-black text-black py-4 font-semibold uppercase tracking-wider hover:bg-gray-50 transition-colors"
                            >
                                Buy Now
                            </button>
                        </div>

                        {!user && (
                            <p className="text-xs text-center text-red-500 mt-2">
                                * You must be logged in to add items to cart.
                            </p>
                        )}
                    </div>

                    <div className="mt-8 border-t pt-8 space-y-2 text-sm text-gray-500">
                        <p>Free standard shipping on orders over $200</p>
                        <p>Returns accepted within 30 days</p>
                    </div>
                </div>
            </div>

            {/* Reviews Section */}
            <div className="mb-24">
                <ReviewList
                    productId={product.id}
                    onStatsUpdate={setReviewStats}
                />
            </div>

            {/* Recommended Section */}
            {recommendations.length > 0 && (
                <div className="border-t border-gray-200 pt-16">
                    <h2 className="text-2xl font-serif font-bold mb-8">You Might Also Like</h2>
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                        {recommendations.map(product => (
                            <ProductCard key={product.id} product={product} />
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};

export default ProductDetail;
