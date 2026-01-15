import React, { useState, useEffect } from 'react';
import { adminService } from '../../services/adminService';

const AdminUsers = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchUsers();
    }, []);

    const fetchUsers = async () => {
        try {
            const data = await adminService.getAllUsers();
            setUsers(data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const toggleRole = async (userId, currentRole) => {
        const newRole = currentRole === 'admin' ? 'customer' : 'admin';
        if (window.confirm(`Change user role to ${newRole}?`)) {
            await adminService.updateUserRole(userId, newRole);
            fetchUsers();
        }
    };

    if (loading) return <div className="p-8 text-gray-500">Loading user database...</div>;

    return (
        <div className="p-8">
            <h1 className="text-3xl font-serif font-bold mb-8 text-gray-900">User Management</h1>
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                <table className="w-full text-left">
                    <thead className="bg-gray-50 border-b border-gray-100">
                        <tr>
                            <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-widest">User Details</th>
                            <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-widest">Account Created</th>
                            <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-widest">Role</th>
                            <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-widest text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {users.map((u) => (
                            <tr key={u.id} className="hover:bg-gray-50 transition-colors">
                                <td className="px-6 py-4">
                                    <div className="flex items-center space-x-4">
                                        <div className="w-10 h-10 rounded-full bg-black text-white flex items-center justify-center font-bold">
                                            {(u.name?.[0] || u.email?.[0] || '?').toUpperCase()}
                                        </div>
                                        <div>
                                            <p className="font-medium text-gray-900">{u.name || 'Anonymous User'}</p>
                                            <p className="text-xs text-gray-400 font-mono">{u.email}</p>
                                        </div>
                                    </div>
                                </td>
                                <td className="px-6 py-4 text-sm text-gray-500">
                                    {u.createdAt?.toDate ? u.createdAt.toDate().toLocaleDateString() : 'Historical Data'}
                                </td>
                                <td className="px-6 py-4">
                                    <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest ${u.role === 'admin' ? 'bg-purple-50 text-purple-600 border border-purple-100' : 'bg-gray-50 text-gray-500 border border-gray-100'}`}>
                                        {u.role}
                                    </span>
                                </td>
                                <td className="px-6 py-4 text-right">
                                    <button onClick={() => toggleRole(u.id, u.role)} className="text-black hover:underline text-xs font-bold uppercase tracking-widest">Switch Role</button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default AdminUsers;
