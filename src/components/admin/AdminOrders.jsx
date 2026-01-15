import React, { useState, useEffect } from 'react';
import { adminService } from '../../services/adminService';

const AdminOrders = ({ filter }) => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchOrders();
    }, [filter]);

    const fetchOrders = async () => {
        try {
            let data = await adminService.getAllOrders();
            if (filter === 'deliveries') {
                data = data.filter(o => o.status === 'pending' || o.status === 'shipped');
            }
            setOrders(data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleStatusUpdate = async (orderId, newStatus) => {
        await adminService.updateOrderStatus(orderId, newStatus);
        fetchOrders();
    };

    if (loading) return <div className="p-8 text-gray-500">Retrieving secure orders...</div>;

    return (
        <div className="p-8">
            <div className="flex justify-between items-center mb-8">
                <h1 className="text-3xl font-serif font-bold text-gray-900">
                    {filter === 'deliveries' ? 'Ready to Deliver' : `Orders (${orders.length})`}
                </h1>
            </div>

            {orders.length === 0 ? (
                <div className="bg-white p-16 rounded-2xl border border-dotted border-gray-200 text-center">
                    <div className="text-6xl mb-4 grayscale opacity-20">🚚</div>
                    <p className="text-gray-400 font-medium">
                        {filter === 'deliveries' ? 'No orders are pending delivery.' : 'No orders have been placed yet.'}
                    </p>
                </div>
            ) : (
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                    <table className="w-full text-left">
                        <thead className="bg-gray-50 border-b border-gray-100">
                            <tr>
                                <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-widest">Order ID</th>
                                <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-widest">Customer</th>
                                <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-widest">Amount</th>
                                <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-widest">Status</th>
                                <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-widest text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {orders.map((o) => (
                                <React.Fragment key={o.id}>
                                    <tr className="hover:bg-gray-50 transition-colors border-l-4 border-transparent hover:border-black">
                                        <td className="px-6 py-4 text-xs font-mono text-gray-400">#{o.id.slice(0, 8).toUpperCase()}</td>
                                        <td className="px-6 py-4">
                                            <p className="font-medium text-gray-900">{o.customerName || 'Customer'}</p>
                                            <p className="text-xs text-gray-400">{o.customerEmail}</p>
                                        </td>
                                        <td className="px-6 py-4 text-sm font-semibold">${o.total}</td>
                                        <td className="px-6 py-4">
                                            <select
                                                value={o.status || 'pending'}
                                                onChange={(e) => handleStatusUpdate(o.id, e.target.value)}
                                                className={`text-[10px] font-bold uppercase tracking-widest border border-gray-100 rounded px-2 py-1 bg-white outline-none cursor-pointer ${o.status === 'delivered' ? 'text-green-600' :
                                                    o.status === 'shipped' ? 'text-blue-600' : 'text-amber-600'
                                                    }`}
                                            >
                                                <option value="pending">Pending</option>
                                                <option value="shipped">Shipped</option>
                                                <option value="delivered">Delivered</option>
                                                <option value="cancelled">Cancelled</option>
                                            </select>
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <span className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Items Below</span>
                                        </td>
                                    </tr>
                                    {/* Product List Row */}
                                    <tr className="bg-gray-50/50">
                                        <td colSpan="5" className="px-12 py-4">
                                            <div className="flex flex-col md:flex-row gap-8">
                                                {/* Items */}
                                                <div className="flex-1">
                                                    <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">Ordered Items</h4>
                                                    <div className="flex flex-wrap gap-4">
                                                        {(o.items || []).map((item, idx) => (
                                                            <div key={idx} className="flex items-center space-x-3 bg-white p-2 rounded-lg border border-gray-100 shadow-sm">
                                                                <div className="w-10 h-10 bg-gray-100 rounded overflow-hidden flex-shrink-0">
                                                                    {item.image ? (
                                                                        <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                                                                    ) : (
                                                                        <div className="w-full h-full flex items-center justify-center text-xs opacity-20">📦</div>
                                                                    )}
                                                                </div>
                                                                <div>
                                                                    <p className="text-xs font-bold text-gray-800">{item.name}</p>
                                                                    <p className="text-[10px] text-gray-500">
                                                                        Size: <span className="font-bold text-gray-900">{item.size}</span> • Qty: {item.quantity} • ${item.price}
                                                                    </p>
                                                                </div>
                                                            </div>
                                                        ))}
                                                        {(!o.items || o.items.length === 0) && (
                                                            <p className="text-xs text-gray-400 italic">No item details available for this order.</p>
                                                        )}
                                                    </div>
                                                </div>

                                                {/* Shipping Info */}
                                                <div className="md:w-1/3 border-l pl-8 border-gray-200">
                                                    <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">Shipping Details</h4>
                                                    {o.shippingDetails ? (
                                                        <div className="text-sm text-gray-600">
                                                            <p className="font-bold text-gray-900">{o.customerName}</p>
                                                            <p>{o.shippingDetails.address}</p>
                                                            <p>{o.shippingDetails.city}, {o.shippingDetails.state} {o.shippingDetails.zip}</p>
                                                        </div>
                                                    ) : (
                                                        <p className="text-xs text-gray-400 italic">No shipping details provided.</p>
                                                    )}
                                                </div>
                                            </div>
                                        </td>
                                    </tr>
                                </React.Fragment>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
};

export default AdminOrders;
