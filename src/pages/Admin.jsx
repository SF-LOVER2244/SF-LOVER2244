import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import AdminDashboard from '../components/admin/AdminDashboard';
import AdminProducts from '../components/admin/AdminProducts';
import AdminOrders from '../components/admin/AdminOrders';
import AdminUsers from '../components/admin/AdminUsers';
import AdminSuggestions from '../components/admin/AdminSuggestions';
import AdminGratitude from '../components/admin/AdminGratitude';

import AdminPOD from '../components/admin/AdminPOD';

const Admin = () => {
    const { user } = useAuth();
    const [activeTab, setActiveTab] = useState('dashboard');

    const menuItems = [
        { id: 'dashboard', label: 'Dashboard', icon: '📊' },
        { id: 'pod', label: 'POD', icon: '🎨' },
        { id: 'suggestions', label: 'Suggestions', icon: '💡' },
        { id: 'products', label: 'Products', icon: '📦' },
        { id: 'orders', label: 'Orders', icon: '🛒' },
        { id: 'deliveries', label: 'Deliveries', icon: '🚚' },
        { id: 'gratitude', label: 'Gratitude', icon: '✨' },
        { id: 'users', label: 'Users', icon: '👥' },
    ];

    const renderContent = () => {
        switch (activeTab) {
            case 'pod': return <AdminPOD />;
            case 'suggestions': return <AdminSuggestions />;
            case 'products': return <AdminProducts />;
            case 'orders': return <AdminOrders />;
            case 'deliveries': return <AdminOrders filter="deliveries" />;
            case 'gratitude': return <AdminGratitude />;
            case 'users': return <AdminUsers />;
            default: return <AdminDashboard onNavigate={setActiveTab} />;
        }
    };

    return (
        <div className="flex min-h-screen bg-gray-50 pt-20">
            {/* Sidebar */}
            <aside className="w-64 bg-white border-r border-gray-100 flex flex-col fixed inset-y-0 pt-20">
                <div className="flex-grow py-8 px-4">
                    <nav className="space-y-2">
                        {menuItems.map((item) => (
                            <button
                                key={item.id}
                                onClick={() => setActiveTab(item.id)}
                                className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-200 ${activeTab === item.id
                                    ? 'bg-black text-white shadow-lg'
                                    : 'text-gray-500 hover:bg-gray-100 hover:text-gray-900'
                                    }`}
                            >
                                <span className="text-xl">{item.icon}</span>
                                <span>{item.label}</span>
                            </button>
                        ))}
                    </nav>
                </div>

                <div className="p-6 border-t border-gray-100">
                    <div className="flex items-center space-x-3 mb-2">
                        <div className="w-8 h-8 rounded-full bg-purple-100 text-purple-600 flex items-center justify-center text-xs font-bold">
                            {(user?.email?.[0] || 'A').toUpperCase()}
                        </div>
                        <div className="overflow-hidden">
                            <p className="text-xs font-bold text-gray-900 truncate">{user?.email}</p>
                            <p className="text-[10px] text-gray-400 uppercase tracking-widest font-bold">Administrator</p>
                        </div>
                    </div>
                </div>
            </aside>

            {/* Main Content Area */}
            <main className="flex-1 ml-64 min-h-screen">
                <div className="max-w-7xl mx-auto">
                    {renderContent()}
                </div>
            </main>
        </div>
    );
};

export default Admin;
