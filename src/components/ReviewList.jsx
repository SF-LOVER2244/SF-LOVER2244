import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { db } from '../firebase';
import { collection, addDoc, query, where, getDocs, orderBy, serverTimestamp } from 'firebase/firestore';
import { Star, User, Send } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const ReviewList = ({ productId, onStatsUpdate }) => {
    const { user } = useAuth();
    const [reviews, setReviews] = useState([]);
    const [rating, setRating] = useState(5);
    const [comment, setComment] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [showForm, setShowForm] = useState(false);

    useEffect(() => {
        const fetchReviews = async () => {
            try {
                const q = query(
                    collection(db, 'reviews'),
                    where('productId', '==', productId),
                    orderBy('createdAt', 'desc')
                );
                const querySnapshot = await getDocs(q);
                const fetchedReviews = [];
                let totalRating = 0;

                querySnapshot.forEach((doc) => {
                    const data = doc.data();
                    fetchedReviews.push({ id: doc.id, ...data });
                    totalRating += data.rating;
                });

                setReviews(fetchedReviews);

                // update parent with stats
                if (onStatsUpdate && fetchedReviews.length > 0) {
                    onStatsUpdate({
                        count: fetchedReviews.length,
                        average: totalRating / fetchedReviews.length
                    });
                }
            } catch (error) {
                // Keep silent on error to not disrupt UI if reviews fail, 
                // but in dev log it.
                // console.error("Error loading reviews", error);
            }
        };

        fetchReviews();
    }, [productId, onStatsUpdate]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!user || !comment.trim()) return;

        setIsSubmitting(true);
        try {
            const newReview = {
                productId,
                userId: user.uid,
                userName: user.displayName || user.email.split('@')[0],
                rating,
                comment,
                createdAt: serverTimestamp()
            };

            const docRef = await addDoc(collection(db, 'reviews'), newReview);

            // Optimistic update
            const optimisticReview = {
                id: docRef.id,
                ...newReview,
                createdAt: { seconds: Date.now() / 1000 }
            };

            const updatedReviews = [optimisticReview, ...reviews];
            setReviews(updatedReviews);

            // Recalculate stats
            const totalRating = updatedReviews.reduce((acc, curr) => acc + curr.rating, 0);
            if (onStatsUpdate) {
                onStatsUpdate({
                    count: updatedReviews.length,
                    average: totalRating / updatedReviews.length
                });
            }

            setComment('');
            setRating(5);
            setShowForm(false);
        } catch (error) {
            console.error("Error submitting review:", error);
            alert("Failed to submit review. Please try again.");
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="py-12 border-t border-gray-100">
            <div className="flex justify-between items-center mb-8">
                <h2 className="text-2xl font-serif font-bold">Customer Reviews ({reviews.length})</h2>
                {user && !showForm && (
                    <button
                        onClick={() => setShowForm(true)}
                        className="text-sm font-semibold border-b border-black hover:text-gray-600 transition-colors"
                    >
                        Write a Review
                    </button>
                )}
            </div>

            <AnimatePresence>
                {showForm && (
                    <motion.form
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        onSubmit={handleSubmit}
                        className="bg-gray-50 p-6 rounded-xl mb-8 overflow-hidden"
                    >
                        <div className="mb-4">
                            <label className="block text-sm font-semibold mb-2">Your Rating</label>
                            <div className="flex space-x-2">
                                {[1, 2, 3, 4, 5].map((star) => (
                                    <button
                                        type="button"
                                        key={star}
                                        onClick={() => setRating(star)}
                                        className="focus:outline-none transition-transform hover:scale-110"
                                    >
                                        <Star
                                            className={`w-6 h-6 ${star <= rating ? 'text-accent fill-current' : 'text-gray-300'}`}
                                        />
                                    </button>
                                ))}
                            </div>
                        </div>
                        <div className="mb-4">
                            <label className="block text-sm font-semibold mb-2">Your Review</label>
                            <textarea
                                value={comment}
                                onChange={(e) => setComment(e.target.value)}
                                className="w-full border border-gray-200 rounded-lg p-3 focus:ring-2 focus:ring-black focus:border-transparent outline-none transition-shadow"
                                rows="3"
                                placeholder="Tell us what you like about this product..."
                                required
                            />
                        </div>
                        <div className="flex justify-end space-x-4">
                            <button
                                type="button"
                                onClick={() => setShowForm(false)}
                                className="px-4 py-2 text-sm text-gray-500 hover:text-black"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={isSubmitting}
                                className="px-6 py-2 bg-black text-white text-sm font-bold rounded-lg hover:bg-gray-800 transition-colors flex items-center disabled:opacity-50"
                            >
                                {isSubmitting ? 'Posting...' : 'Post Review'}
                            </button>
                        </div>
                    </motion.form>
                )}
            </AnimatePresence>

            <div className="space-y-8">
                {reviews.length === 0 ? (
                    <p className="text-gray-400 italic">No reviews yet. Be the first to share your thoughts!</p>
                ) : (
                    reviews.map((review) => (
                        <div key={review.id} className="border-b border-gray-50 pb-8 last:border-0 last:pb-0">
                            <div className="flex justify-between items-start mb-2">
                                <div className="flex items-center space-x-3">
                                    <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-400">
                                        <User size={16} />
                                    </div>
                                    <div>
                                        <p className="text-sm font-bold text-gray-900">{review.userName}</p>
                                        <div className="flex items-center space-x-1">
                                            {[...Array(5)].map((_, i) => (
                                                <Star
                                                    key={i}
                                                    className={`w-3 h-3 ${i < review.rating ? 'text-accent fill-current' : 'text-gray-200'}`}
                                                />
                                            ))}
                                        </div>
                                    </div>
                                </div>
                                <span className="text-xs text-gray-400">
                                    {review.createdAt?.seconds
                                        ? new Date(review.createdAt.seconds * 1000).toLocaleDateString()
                                        : 'Just now'}
                                </span>
                            </div>
                            <p className="text-gray-600 text-sm leading-relaxed pl-11">{review.comment}</p>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};

export default ReviewList;
