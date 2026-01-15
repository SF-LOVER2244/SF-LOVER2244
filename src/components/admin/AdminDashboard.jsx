import React, { useState, useEffect } from 'react';
import { adminService } from '../../services/adminService';
import { useProducts } from '../../context/ProductContext';

const AdminDashboard = ({ onNavigate }) => {
    const { products } = useProducts();
    const [stats, setStats] = useState({
        totalUsers: 0,
        totalOrders: 0,
        totalValue: 0,
        categories: 0
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const users = await adminService.getAllUsers();
                const orders = await adminService.getAllOrders();
                const productMeta = await adminService.getProductStats();

                setStats({
                    totalUsers: users.length,
                    totalOrders: orders.length,
                    totalValue: productMeta.totalValue,
                    categories: productMeta.categories
                });
            } catch (err) {
                console.error("Dashboard stats error:", err);
            } finally {
                setLoading(false);
            }
        };
        fetchStats();
    }, []);

    const cards = [
        { id: 'deliveries', label: 'Total Products', value: products.length, icon: '📦', color: 'bg-blue-50 text-blue-600' },
        { id: 'users', label: 'Total Users', value: stats.totalUsers, icon: '👥', color: 'bg-purple-50 text-purple-600' },
        { id: 'orders', label: 'Total Orders', value: stats.totalOrders, icon: '🛒', color: 'bg-green-50 text-green-600' },
        { id: 'products', label: 'Inventory Value', value: `$${stats.totalValue.toLocaleString()}`, icon: '💰', color: 'bg-amber-50 text-amber-600' },
    ];

    if (loading) return <div className="p-8 text-gray-500 animate-pulse">Loading dashboard metrics...</div>;

    return (
        <div className="p-8">
            <h1 className="text-3xl font-serif font-bold mb-8 text-gray-900">Overview</h1>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
                {cards.map((card, i) => (
                    <div
                        key={i}
                        onClick={() => onNavigate(card.id)}
                        className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-all cursor-pointer hover:scale-[1.02] active:scale-[0.98]"
                    >
                        <div className="flex items-center justify-between mb-4">
                            <span className={`w-12 h-12 flex items-center justify-center rounded-xl text-2xl ${card.color}`}>
                                {card.icon}
                            </span>
                        </div>
                        <h3 className="text-sm font-medium text-gray-500 mb-1">{card.label}</h3>
                        <p className="text-2xl font-bold text-gray-900">{card.value}</p>
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="bg-white p-8 rounded-2xl border border-gray-100 shadow-sm">
                    <h2 className="text-xl font-bold mb-6">Recent Activity</h2>
                    <div className="space-y-4">
                        <p className="text-sm text-gray-500 italic">No recent activity recorded yet.</p>
                    </div>
                </div>
                <div className="bg-white p-8 rounded-2xl border border-gray-100 shadow-sm">
                    <h2 className="text-xl font-bold mb-6">Inventory Status</h2>
                    <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                        <div>
                            <p className="text-sm font-semibold uppercase text-gray-400 tracking-wider">Unique Categories</p>
                            <p className="text-xl font-bold">{stats.categories}</p>
                        </div>
                        <div className="text-4xl opacity-20">🏷️</div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;
