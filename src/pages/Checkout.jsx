import React, { useState, useEffect } from 'react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { doc, collection, addDoc, serverTimestamp, getDocs } from 'firebase/firestore';
import { db } from '../firebase';

const Checkout = () => {
    const { cart, getCartTotal, clearCart } = useCart();
    const { user } = useAuth();
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        firstName: user?.displayName?.split(' ')[0] || '',
        lastName: user?.displayName?.split(' ')[1] || '',
        email: user?.email || '',
        address: '',
        city: '',
        state: '',
        zip: '',
        cardNumber: '',
        expiry: '',
        cvv: ''
    });

    const [loading, setLoading] = useState(false);
    const [step, setStep] = useState(1); // 1: Shipping, 2: Payment, 3: Success

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const calculateTotal = () => {
        return getCartTotal().toFixed(2);
    };

    const handlePlaceOrder = async (e) => {
        e.preventDefault();
        setLoading(true);

        // Simulate payment processing
        setTimeout(async () => {
            try {
                const orderData = {
                    userId: user?.uid || 'guest',
                    customerName: `${formData.firstName} ${formData.lastName}`,
                    customerEmail: formData.email,
                    items: cart,
                    total: parseFloat(calculateTotal()),
                    shippingDetails: {
                        address: formData.address,
                        city: formData.city,
                        state: formData.state,
                        zip: formData.zip
                    },
                    status: 'pending',
                    createdAt: serverTimestamp()
                };

                await addDoc(collection(db, 'orders'), orderData);

                clearCart();
                setStep(3);
            } catch (error) {
                console.error("Error placing order:", error);
                alert("Failed to place order. Please try again.");
            } finally {
                setLoading(false);
            }
        }, 2000); // 2 second mock delay
    };

    if (cart.length === 0 && step !== 3) {
        navigate('/collections');
        return null;
    }

    const [gratitudeNote, setGratitudeNote] = useState(null);

    useEffect(() => {
        if (step === 3) {
            const fetchGratitude = async () => {
                try {
                    const q = collection(db, 'gratitude_notes');
                    const snapshot = await getDocs(q);
                    const notes = snapshot.docs.map(d => d.data());
                    if (notes.length > 0) {
                        const random = notes[Math.floor(Math.random() * notes.length)];
                        setGratitudeNote(random);
                    }
                } catch (e) {
                    console.error("Error fetching gratitude", e);
                }
            };
            fetchGratitude();
        }
    }, [step]);

    if (step === 3) {
        return (
            <div className="min-h-screen pt-24 px-4 flex items-center justify-center bg-gray-50">
                <div className="bg-white p-8 rounded-lg shadow-lg max-w-md w-full text-center">
                    <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-green-100 mb-4">
                        <svg className="h-6 w-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
                        </svg>
                    </div>
                    <h2 className="text-2xl font-bold text-gray-900 mb-2">Order Placed Successfully!</h2>
                    <p className="text-gray-600 mb-8">Thank you for your purchase. We'll send a confirmation email shortly.</p>

                    {gratitudeNote && (
                        <div className="bg-gradient-to-br from-gray-900 to-black text-white p-6 rounded-xl shadow-xl mb-8 relative overflow-hidden transform transition-all hover:scale-105 duration-500">
                            <div className="absolute top-0 right-0 -mt-4 -mr-4 w-24 h-24 bg-white opacity-10 rounded-full blur-xl"></div>
                            <p className="text-xs font-bold text-yellow-500 uppercase tracking-widest mb-4">A Gift For You</p>
                            <p className="font-serif italic text-lg leading-relaxed mb-6">
                                "{gratitudeNote.content}"
                            </p>
                            <div className="bg-white/10 backdrop-blur-sm p-3 rounded-lg border border-white/20">
                                <p className="text-[10px] uppercase font-bold text-gray-400 mb-1">Your Exclusive Coupon</p>
                                <p className="font-mono text-xl font-bold tracking-wider text-white">THANKS-{Math.random().toString(36).substr(2, 5).toUpperCase()}</p>
                            </div>
                        </div>
                    )}

                    <button
                        onClick={() => navigate('/')}
                        className="w-full bg-indigo-600 text-white py-2 px-4 rounded-md hover:bg-indigo-700 transition"
                    >
                        Return to Home
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen pt-24 px-4 sm:px-6 lg:px-8 bg-gray-50">
            <div className="max-w-7xl mx-auto">
                <h1 className="text-3xl font-extrabold text-gray-900 mb-8 border-b pb-4">Checkout</h1>
                <div className="lg:grid lg:grid-cols-2 lg:gap-x-12 xl:gap-x-16">

                    {/* Form Side */}
                    <div>
                        <form onSubmit={handlePlaceOrder}>
                            {/* Shipping Information */}
                            <div className="mb-8">
                                <h2 className="text-xl font-medium text-gray-900 mb-4">Shipping Information</h2>
                                <div className="grid grid-cols-1 gap-y-6 gap-x-4 sm:grid-cols-2">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">First name</label>
                                        <input
                                            type="text"
                                            name="firstName"
                                            required
                                            value={formData.firstName}
                                            onChange={handleChange}
                                            className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm p-2 border"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">Last name</label>
                                        <input
                                            type="text"
                                            name="lastName"
                                            required
                                            value={formData.lastName}
                                            onChange={handleChange}
                                            className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm p-2 border"
                                        />
                                    </div>
                                    <div className="sm:col-span-2">
                                        <label className="block text-sm font-medium text-gray-700">Address</label>
                                        <input
                                            type="text"
                                            name="address"
                                            required
                                            value={formData.address}
                                            onChange={handleChange}
                                            className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm p-2 border"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">City</label>
                                        <input
                                            type="text"
                                            name="city"
                                            required
                                            value={formData.city}
                                            onChange={handleChange}
                                            className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm p-2 border"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">State</label>
                                        <input
                                            type="text"
                                            name="state"
                                            required
                                            value={formData.state}
                                            onChange={handleChange}
                                            className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm p-2 border"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">ZIP</label>
                                        <input
                                            type="text"
                                            name="zip"
                                            required
                                            value={formData.zip}
                                            onChange={handleChange}
                                            className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm p-2 border"
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Payment Mock */}
                            <div className="mb-8 border-t pt-8">
                                <h2 className="text-xl font-medium text-gray-900 mb-4">Payment Details</h2>
                                <div className="bg-yellow-50 p-4 rounded-md mb-4 border border-yellow-200">
                                    <p className="text-sm text-yellow-800">Note: This is a simulation. Do not enter real credit card details.</p>
                                </div>
                                <div className="grid grid-cols-1 gap-y-6 gap-x-4 sm:grid-cols-2">
                                    <div className="sm:col-span-2">
                                        <label className="block text-sm font-medium text-gray-700">Card Number</label>
                                        <input
                                            type="text"
                                            name="cardNumber"
                                            value={formData.cardNumber}
                                            onChange={handleChange}
                                            placeholder="0000 0000 0000 0000"
                                            className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm p-2 border"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">Expiration Date</label>
                                        <input
                                            type="text"
                                            name="expiry"
                                            value={formData.expiry}
                                            onChange={handleChange}
                                            placeholder="MM/YY"
                                            className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm p-2 border"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">CVV</label>
                                        <input
                                            type="text"
                                            name="cvv"
                                            value={formData.cvv}
                                            onChange={handleChange}
                                            placeholder="123"
                                            className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm p-2 border"
                                        />
                                    </div>
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={loading}
                                className={`w-full flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 ${loading ? 'opacity-75 cursor-not-allowed' : ''}`}
                            >
                                {loading ? 'Processing...' : `Pay $${calculateTotal()}`}
                            </button>
                        </form>
                    </div>

                    {/* Order Summary Side */}
                    <div className="mt-10 lg:mt-0">
                        <div className="bg-white border border-gray-200 rounded-lg shadow-sm">
                            <h2 className="sr-only">Items in your cart</h2>
                            <ul className="divide-y divide-gray-200">
                                {cart.map((item) => (
                                    <li key={`${item.id}-${item.size}`} className="p-4 flex">
                                        <div className="flex-shrink-0 w-20 h-20 border border-gray-200 rounded-md overflow-hidden">
                                            <img src={item.image} alt={item.name} className="w-full h-full object-center object-cover" />
                                        </div>
                                        <div className="ml-4 flex-1 flex flex-col">
                                            <div>
                                                <div className="flex justify-between text-base font-medium text-gray-900">
                                                    <h3>{item.name}</h3>
                                                    <p className="ml-4">${(item.price * item.quantity).toFixed(2)}</p>
                                                </div>
                                            </div>
                                            <div className="flex-1 flex items-end justify-between text-sm">
                                                <p className="text-gray-500">Qty {item.quantity}</p>
                                            </div>
                                        </div>
                                    </li>
                                ))}
                            </ul>
                            <dl className="border-t border-gray-200 py-6 px-4 space-y-6 sm:px-6">
                                <div className="flex items-center justify-between">
                                    <dt className="text-sm">Subtotal</dt>
                                    <dd className="text-sm font-medium text-gray-900">${calculateTotal()}</dd>
                                </div>
                                <div className="flex items-center justify-between border-t border-gray-200 pt-6">
                                    <dt className="text-base font-bold">Total</dt>
                                    <dd className="text-base font-bold text-gray-900">${calculateTotal()}</dd>
                                </div>
                            </dl>
                        </div>
                    </div>

                </div>
            </div>
        </div>
    );
};

export default Checkout;
