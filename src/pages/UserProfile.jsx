import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { db } from '../firebase';
import { collection, query, where, getDocs, orderBy } from 'firebase/firestore';
import { User, Package, LogOut, Phone, MapPin, Mail, Edit2, Save, X, Plus, Trash2, Check } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const UserProfile = () => {
    const { user, logout, updateUserProfile } = useAuth();
    const navigate = useNavigate();
    const [orders, setOrders] = useState([]);
    const [loadingOrders, setLoadingOrders] = useState(true);
    const [activeTab, setActiveTab] = useState('orders');

    // Edit mode states
    const [isEditing, setIsEditing] = useState(false);
    const [isSaving, setSaving] = useState(false);
    const [editForm, setEditForm] = useState({
        name: '',
        phone: ''
    });

    // Address management states
    const [addresses, setAddresses] = useState([]);
    const [isAddingAddress, setIsAddingAddress] = useState(false);
    const [editingAddressIndex, setEditingAddressIndex] = useState(null);
    const [addressForm, setAddressForm] = useState({
        street: '',
        city: '',
        state: '',
        pincode: '',
        isDefault: false
    });

    const [notification, setNotification] = useState({ show: false, message: '', type: '' });

    useEffect(() => {
        if (!user) {
            navigate('/login');
            return;
        }

        // Initialize form with user data
        setEditForm({
            name: user.displayName || user.name || '',
            phone: user.phone || user.phoneNumber || ''
        });

        // Initialize addresses
        setAddresses(user.addresses || []);

        const fetchOrders = async () => {
            try {
                const q = query(
                    collection(db, 'orders'),
                    where('userId', '==', user.uid),
                    orderBy('createdAt', 'desc')
                );
                const querySnapshot = await getDocs(q);
                const ordersData = [];
                querySnapshot.forEach((doc) => {
                    ordersData.push({ id: doc.id, ...doc.data() });
                });
                setOrders(ordersData);
            } catch (error) {
                console.error("Error fetching orders:", error);
            } finally {
                setLoadingOrders(false);
            }
        };

        fetchOrders();
    }, [user, navigate]);

    const showNotification = (message, type = 'success') => {
        setNotification({ show: true, message, type });
        setTimeout(() => setNotification({ show: false, message: '', type: '' }), 3000);
    };

    const handleLogout = async () => {
        try {
            await logout();
            navigate('/');
        } catch (error) {
            console.error("Failed to log out", error);
        }
    };

    const handleSaveProfile = async () => {
        try {
            setSaving(true);
            await updateUserProfile({
                name: editForm.name,
                phone: editForm.phone,
                addresses: addresses
            });
            setIsEditing(false);
            showNotification('Profile updated successfully!', 'success');
        } catch (error) {
            console.error('Error updating profile:', error);
            showNotification('Failed to update profile. Please try again.', 'error');
        } finally {
            setSaving(false);
        }
    };

    const handleCancelEdit = () => {
        setIsEditing(false);
        setEditForm({
            name: user.displayName || user.name || '',
            phone: user.phone || user.phoneNumber || ''
        });
        setAddresses(user.addresses || []);
    };

    const handleAddAddress = () => {
        if (!addressForm.street || !addressForm.city || !addressForm.state || !addressForm.pincode) {
            showNotification('Please fill all address fields', 'error');
            return;
        }

        const newAddress = { ...addressForm };

        // If this is the first address or marked as default, set it as default
        if (addresses.length === 0 || newAddress.isDefault) {
            setAddresses(prev => prev.map(addr => ({ ...addr, isDefault: false })));
            newAddress.isDefault = true;
        }

        setAddresses(prev => [...prev, newAddress]);
        setAddressForm({ street: '', city: '', state: '', pincode: '', isDefault: false });
        setIsAddingAddress(false);
        showNotification('Address added successfully!', 'success');
    };

    const handleEditAddress = (index) => {
        setEditingAddressIndex(index);
        setAddressForm(addresses[index]);
    };

    const handleUpdateAddress = () => {
        if (!addressForm.street || !addressForm.city || !addressForm.state || !addressForm.pincode) {
            showNotification('Please fill all address fields', 'error');
            return;
        }

        const updatedAddresses = [...addresses];

        // If setting as default, unset others
        if (addressForm.isDefault) {
            updatedAddresses.forEach((addr, idx) => {
                if (idx !== editingAddressIndex) addr.isDefault = false;
            });
        }

        updatedAddresses[editingAddressIndex] = { ...addressForm };
        setAddresses(updatedAddresses);
        setEditingAddressIndex(null);
        setAddressForm({ street: '', city: '', state: '', pincode: '', isDefault: false });
        showNotification('Address updated successfully!', 'success');
    };

    const handleDeleteAddress = (index) => {
        const updatedAddresses = addresses.filter((_, idx) => idx !== index);

        // If deleted address was default and there are other addresses, make first one default
        if (addresses[index].isDefault && updatedAddresses.length > 0) {
            updatedAddresses[0].isDefault = true;
        }

        setAddresses(updatedAddresses);
        showNotification('Address deleted successfully!', 'success');
    };

    const handleSetDefaultAddress = (index) => {
        const updatedAddresses = addresses.map((addr, idx) => ({
            ...addr,
            isDefault: idx === index
        }));
        setAddresses(updatedAddresses);
        showNotification('Default address updated!', 'success');
    };

    if (!user) return null;

    const defaultAddress = addresses.find(addr => addr.isDefault);

    return (
        <div className="min-h-screen pt-32 pb-20 px-4 sm:px-6 lg:px-8 bg-gray-50">
            {/* Notification */}
            {notification.show && (
                <div className={`fixed top-24 right-4 z-50 px-6 py-3 rounded-lg shadow-lg animate-slide-in ${notification.type === 'success' ? 'bg-green-500 text-white' : 'bg-red-500 text-white'
                    }`}>
                    {notification.message}
                </div>
            )}

            <div className="max-w-6xl mx-auto">
                <div className="flex flex-col md:flex-row gap-8">
                    {/* Sidebar Profile Card */}
                    <div className="w-full md:w-1/3">
                        <div className="bg-white rounded-2xl shadow-sm p-8 text-center border border-gray-100 sticky top-32">
                            <div className="w-24 h-24 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-full mx-auto mb-6 flex items-center justify-center text-3xl font-bold text-white shadow-lg">
                                {user.displayName?.[0] || user.email?.[0] || 'U'}
                            </div>
                            <h2 className="text-2xl font-bold text-gray-900 mb-1">{user.displayName || 'Customer'}</h2>
                            <p className="text-gray-500 text-sm mb-6">{user.email}</p>

                            <div className="flex flex-col space-y-3">
                                <button
                                    onClick={() => setActiveTab('orders')}
                                    className={`w-full py-3 px-4 rounded-xl flex items-center space-x-3 transition-all ${activeTab === 'orders' ? 'bg-black text-white shadow-md' : 'bg-gray-50 text-gray-600 hover:bg-gray-100'}`}
                                >
                                    <Package size={20} />
                                    <span className="font-medium">My Orders</span>
                                </button>
                                <button
                                    onClick={() => setActiveTab('profile')}
                                    className={`w-full py-3 px-4 rounded-xl flex items-center space-x-3 transition-all ${activeTab === 'profile' ? 'bg-black text-white shadow-md' : 'bg-gray-50 text-gray-600 hover:bg-gray-100'}`}
                                >
                                    <User size={20} />
                                    <span className="font-medium">Profile Settings</span>
                                </button>
                                <button
                                    onClick={handleLogout}
                                    className="w-full py-3 px-4 rounded-xl flex items-center space-x-3 bg-red-50 text-red-600 hover:bg-red-100 transition-all mt-4"
                                >
                                    <LogOut size={20} />
                                    <span className="font-medium">Sign Out</span>
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Content Area */}
                    <div className="w-full md:w-2/3">
                        {activeTab === 'orders' ? (
                            <div>
                                <h3 className="text-2xl font-bold text-gray-900 mb-6 flex items-center">
                                    <Package className="mr-3" /> Order History
                                </h3>

                                {loadingOrders ? (
                                    <div className="text-center py-12 text-gray-500">Loading orders...</div>
                                ) : orders.length === 0 ? (
                                    <div className="bg-white rounded-2xl p-12 text-center border border-gray-100 shadow-sm">
                                        <div className="bg-gray-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 text-gray-400">
                                            <Package size={32} />
                                        </div>
                                        <h4 className="text-xl font-semibold text-gray-900 mb-2">No orders yet</h4>
                                        <p className="text-gray-500 mb-6">Looks like you haven't placed any orders yet.</p>
                                        <button onClick={() => navigate('/collections')} className="text-indigo-600 font-semibold hover:underline">Start Shopping</button>
                                    </div>
                                ) : (
                                    <div className="space-y-6">
                                        {orders.map((order) => (
                                            <div key={order.id} className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                                                <div className="bg-gray-50 px-6 py-4 border-b border-gray-200 flex flex-wrap justify-between items-center gap-4">
                                                    <div>
                                                        <p className="text-xs text-gray-500 uppercase tracking-widest font-semibold">Order ID</p>
                                                        <p className="text-sm font-mono text-gray-900">#{order.id.slice(-6).toUpperCase()}</p>
                                                    </div>
                                                    <div>
                                                        <p className="text-xs text-gray-500 uppercase tracking-widest font-semibold">Date</p>
                                                        <p className="text-sm text-gray-900">
                                                            {order.createdAt?.seconds ? new Date(order.createdAt.seconds * 1000).toLocaleDateString() : 'Just now'}
                                                        </p>
                                                    </div>
                                                    <div>
                                                        <p className="text-xs text-gray-500 uppercase tracking-widest font-semibold">Total</p>
                                                        <p className="text-sm font-bold text-gray-900">${order.total}</p>
                                                    </div>
                                                    <div>
                                                        <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${order.status === 'delivered' ? 'bg-green-100 text-green-700' :
                                                            order.status === 'shipped' ? 'bg-blue-100 text-blue-700' :
                                                                'bg-yellow-100 text-yellow-700'
                                                            }`}>
                                                            {order.status || 'Pending'}
                                                        </span>
                                                    </div>
                                                </div>
                                                <div className="p-6">
                                                    <ul className="divide-y divide-gray-100">
                                                        {order.items?.map((item, idx) => (
                                                            <li key={`${order.id}-${idx}`} className="py-4 first:pt-0 last:pb-0 flex items-center">
                                                                <div className="h-16 w-16 flex-shrink-0 overflow-hidden rounded-md border border-gray-200">
                                                                    <img src={item.image} alt={item.name} className="h-full w-full object-cover object-center" />
                                                                </div>
                                                                <div className="ml-4 flex-1">
                                                                    <p className="text-sm font-medium text-gray-900">{item.name}</p>
                                                                    <p className="text-sm text-gray-500">Size: {item.size} | Qty: {item.quantity}</p>
                                                                </div>
                                                                <p className="text-sm font-medium text-gray-900">${item.price}</p>
                                                            </li>
                                                        ))}
                                                    </ul>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        ) : (
                            <div>
                                <div className="flex items-center justify-between mb-6">
                                    <h3 className="text-2xl font-bold text-gray-900 flex items-center">
                                        <User className="mr-3" /> Profile Information
                                    </h3>
                                    {!isEditing && (
                                        <button
                                            onClick={() => setIsEditing(true)}
                                            className="flex items-center space-x-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-all shadow-sm"
                                        >
                                            <Edit2 size={18} />
                                            <span className="font-medium">Edit Profile</span>
                                        </button>
                                    )}
                                </div>

                                <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
                                        <div>
                                            <h4 className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-4">Contact Info</h4>
                                            <div className="space-y-4">
                                                {/* Name Field */}
                                                <div className="flex items-start space-x-3">
                                                    <User className="text-gray-400 mt-1" size={18} />
                                                    <div className="flex-1">
                                                        <p className="text-sm text-gray-500">Full Name</p>
                                                        {isEditing ? (
                                                            <input
                                                                type="text"
                                                                value={editForm.name}
                                                                onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                                                                className="w-full mt-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                                                                placeholder="Enter your name"
                                                            />
                                                        ) : (
                                                            <p className="font-medium text-gray-900">{user.displayName || user.name || 'Not provided'}</p>
                                                        )}
                                                    </div>
                                                </div>

                                                {/* Email Field */}
                                                <div className="flex items-start space-x-3">
                                                    <Mail className="text-gray-400 mt-1" size={18} />
                                                    <div>
                                                        <p className="text-sm text-gray-500">Email Address</p>
                                                        <p className="font-medium text-gray-900">{user.email}</p>
                                                    </div>
                                                </div>

                                                {/* Phone Field */}
                                                <div className="flex items-start space-x-3">
                                                    <Phone className="text-gray-400 mt-1" size={18} />
                                                    <div className="flex-1">
                                                        <p className="text-sm text-gray-500">Phone</p>
                                                        {isEditing ? (
                                                            <input
                                                                type="tel"
                                                                value={editForm.phone}
                                                                onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                                                                className="w-full mt-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                                                                placeholder="Enter phone number"
                                                            />
                                                        ) : (
                                                            <p className="font-medium text-gray-900">{user.phone || user.phoneNumber || 'Not provided'}</p>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        <div>
                                            <h4 className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-4">Shipping Address</h4>
                                            {!isEditing && defaultAddress ? (
                                                <div className="flex items-start space-x-3">
                                                    <MapPin className="text-gray-400 mt-1" size={18} />
                                                    <div>
                                                        <p className="text-sm text-gray-500">Default Address</p>
                                                        <p className="font-medium text-gray-900">{defaultAddress.street}</p>
                                                        <p className="text-sm text-gray-600">{defaultAddress.city}, {defaultAddress.state} - {defaultAddress.pincode}</p>
                                                    </div>
                                                </div>
                                            ) : !isEditing && !defaultAddress ? (
                                                <div className="flex items-start space-x-3">
                                                    <MapPin className="text-gray-400 mt-1" size={18} />
                                                    <div>
                                                        <p className="text-sm text-gray-500">Default Address</p>
                                                        <p className="font-medium text-gray-400 italic text-sm">No default address saved.</p>
                                                    </div>
                                                </div>
                                            ) : null}
                                        </div>
                                    </div>

                                    {/* Address Management Section (Only in Edit Mode) */}
                                    {isEditing && (
                                        <div className="border-t border-gray-200 pt-8">
                                            <div className="flex items-center justify-between mb-4">
                                                <h4 className="text-sm font-bold text-gray-400 uppercase tracking-widest">Manage Addresses</h4>
                                                {!isAddingAddress && editingAddressIndex === null && (
                                                    <button
                                                        onClick={() => setIsAddingAddress(true)}
                                                        className="flex items-center space-x-2 px-3 py-2 bg-indigo-50 text-indigo-600 rounded-lg hover:bg-indigo-100 transition-all text-sm font-medium"
                                                    >
                                                        <Plus size={16} />
                                                        <span>Add New Address</span>
                                                    </button>
                                                )}
                                            </div>

                                            {/* Address List */}
                                            <div className="space-y-3 mb-4">
                                                {addresses.map((address, index) => (
                                                    editingAddressIndex === index ? (
                                                        // Edit Address Form
                                                        <div key={index} className="bg-gray-50 p-4 rounded-lg border-2 border-indigo-300">
                                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3">
                                                                <input
                                                                    type="text"
                                                                    value={addressForm.street}
                                                                    onChange={(e) => setAddressForm({ ...addressForm, street: e.target.value })}
                                                                    className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 text-sm"
                                                                    placeholder="Street Address"
                                                                />
                                                                <input
                                                                    type="text"
                                                                    value={addressForm.city}
                                                                    onChange={(e) => setAddressForm({ ...addressForm, city: e.target.value })}
                                                                    className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 text-sm"
                                                                    placeholder="City"
                                                                />
                                                                <input
                                                                    type="text"
                                                                    value={addressForm.state}
                                                                    onChange={(e) => setAddressForm({ ...addressForm, state: e.target.value })}
                                                                    className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 text-sm"
                                                                    placeholder="State"
                                                                />
                                                                <input
                                                                    type="text"
                                                                    value={addressForm.pincode}
                                                                    onChange={(e) => setAddressForm({ ...addressForm, pincode: e.target.value })}
                                                                    className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 text-sm"
                                                                    placeholder="Pincode"
                                                                />
                                                            </div>
                                                            <div className="flex items-center justify-between">
                                                                <label className="flex items-center space-x-2 text-sm text-gray-700 cursor-pointer">
                                                                    <input
                                                                        type="checkbox"
                                                                        checked={addressForm.isDefault}
                                                                        onChange={(e) => setAddressForm({ ...addressForm, isDefault: e.target.checked })}
                                                                        className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                                                                    />
                                                                    <span>Set as default address</span>
                                                                </label>
                                                                <div className="flex space-x-2">
                                                                    <button
                                                                        onClick={handleUpdateAddress}
                                                                        className="px-3 py-1.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 text-sm font-medium flex items-center space-x-1"
                                                                    >
                                                                        <Save size={14} />
                                                                        <span>Update</span>
                                                                    </button>
                                                                    <button
                                                                        onClick={() => {
                                                                            setEditingAddressIndex(null);
                                                                            setAddressForm({ street: '', city: '', state: '', pincode: '', isDefault: false });
                                                                        }}
                                                                        className="px-3 py-1.5 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 text-sm font-medium flex items-center space-x-1"
                                                                    >
                                                                        <X size={14} />
                                                                        <span>Cancel</span>
                                                                    </button>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    ) : (
                                                        // Display Address
                                                        <div key={index} className={`bg-gray-50 p-4 rounded-lg border ${address.isDefault ? 'border-indigo-300 bg-indigo-50' : 'border-gray-200'}`}>
                                                            <div className="flex items-start justify-between">
                                                                <div className="flex-1">
                                                                    <div className="flex items-center space-x-2 mb-1">
                                                                        <MapPin size={16} className="text-gray-500" />
                                                                        {address.isDefault && (
                                                                            <span className="px-2 py-0.5 bg-indigo-600 text-white text-xs font-bold rounded-full">DEFAULT</span>
                                                                        )}
                                                                    </div>
                                                                    <p className="font-medium text-gray-900">{address.street}</p>
                                                                    <p className="text-sm text-gray-600">{address.city}, {address.state} - {address.pincode}</p>
                                                                </div>
                                                                <div className="flex space-x-2">
                                                                    {!address.isDefault && (
                                                                        <button
                                                                            onClick={() => handleSetDefaultAddress(index)}
                                                                            className="p-2 text-gray-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all"
                                                                            title="Set as default"
                                                                        >
                                                                            <Check size={18} />
                                                                        </button>
                                                                    )}
                                                                    <button
                                                                        onClick={() => handleEditAddress(index)}
                                                                        className="p-2 text-gray-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all"
                                                                        title="Edit address"
                                                                    >
                                                                        <Edit2 size={18} />
                                                                    </button>
                                                                    <button
                                                                        onClick={() => handleDeleteAddress(index)}
                                                                        className="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                                                                        title="Delete address"
                                                                    >
                                                                        <Trash2 size={18} />
                                                                    </button>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    )
                                                ))}
                                            </div>

                                            {/* Add New Address Form */}
                                            {isAddingAddress && (
                                                <div className="bg-indigo-50 p-4 rounded-lg border-2 border-indigo-300">
                                                    <h5 className="font-semibold text-gray-900 mb-3 text-sm">Add New Address</h5>
                                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3">
                                                        <input
                                                            type="text"
                                                            value={addressForm.street}
                                                            onChange={(e) => setAddressForm({ ...addressForm, street: e.target.value })}
                                                            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 text-sm"
                                                            placeholder="Street Address"
                                                        />
                                                        <input
                                                            type="text"
                                                            value={addressForm.city}
                                                            onChange={(e) => setAddressForm({ ...addressForm, city: e.target.value })}
                                                            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 text-sm"
                                                            placeholder="City"
                                                        />
                                                        <input
                                                            type="text"
                                                            value={addressForm.state}
                                                            onChange={(e) => setAddressForm({ ...addressForm, state: e.target.value })}
                                                            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 text-sm"
                                                            placeholder="State"
                                                        />
                                                        <input
                                                            type="text"
                                                            value={addressForm.pincode}
                                                            onChange={(e) => setAddressForm({ ...addressForm, pincode: e.target.value })}
                                                            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 text-sm"
                                                            placeholder="Pincode"
                                                        />
                                                    </div>
                                                    <div className="flex items-center justify-between">
                                                        <label className="flex items-center space-x-2 text-sm text-gray-700 cursor-pointer">
                                                            <input
                                                                type="checkbox"
                                                                checked={addressForm.isDefault}
                                                                onChange={(e) => setAddressForm({ ...addressForm, isDefault: e.target.checked })}
                                                                className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                                                            />
                                                            <span>Set as default address</span>
                                                        </label>
                                                        <div className="flex space-x-2">
                                                            <button
                                                                onClick={handleAddAddress}
                                                                className="px-3 py-1.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 text-sm font-medium flex items-center space-x-1"
                                                            >
                                                                <Plus size={14} />
                                                                <span>Add Address</span>
                                                            </button>
                                                            <button
                                                                onClick={() => {
                                                                    setIsAddingAddress(false);
                                                                    setAddressForm({ street: '', city: '', state: '', pincode: '', isDefault: false });
                                                                }}
                                                                className="px-3 py-1.5 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 text-sm font-medium flex items-center space-x-1"
                                                            >
                                                                <X size={14} />
                                                                <span>Cancel</span>
                                                            </button>
                                                        </div>
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    )}

                                    {/* Save/Cancel Buttons */}
                                    {isEditing && (
                                        <div className="flex justify-end space-x-3 mt-6 pt-6 border-t border-gray-200">
                                            <button
                                                onClick={handleCancelEdit}
                                                disabled={isSaving}
                                                className="px-6 py-2.5 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-all font-medium flex items-center space-x-2"
                                            >
                                                <X size={18} />
                                                <span>Cancel</span>
                                            </button>
                                            <button
                                                onClick={handleSaveProfile}
                                                disabled={isSaving}
                                                className="px-6 py-2.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-all font-medium flex items-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
                                            >
                                                <Save size={18} />
                                                <span>{isSaving ? 'Saving...' : 'Save Changes'}</span>
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default UserProfile;
