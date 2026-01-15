import React, { useEffect, useState } from 'react';
import { fetchDailyInternetSuggestions, fetchDailyUserSuggestions } from '../../0algos/suggestionEngine';
import { Check, ExternalLink, Image as ImageIcon, User } from 'lucide-react';

const AdminSuggestions = () => {
    const [internetSuggestions, setInternetSuggestions] = useState([]);
    const [userSuggestions, setUserSuggestions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedItems, setSelectedItems] = useState(new Set());

    useEffect(() => {
        const loadData = async () => {
            setLoading(true);
            const [internet, user] = await Promise.all([
                fetchDailyInternetSuggestions(),
                fetchDailyUserSuggestions()
            ]);
            setInternetSuggestions(internet);
            setUserSuggestions(user);
            setLoading(false);
        };
        loadData();
    }, []);

    const toggleSelection = (id) => {
        const newSelected = new Set(selectedItems);
        if (newSelected.has(id)) {
            newSelected.delete(id);
        } else {
            newSelected.add(id);
        }
        setSelectedItems(newSelected);
    };

    if (loading) {
        return <div className="p-8 text-center text-gray-500">Loading daily suggestions...</div>;
    }

    return (
        <div className="p-6">
            <header className="mb-8">
                <h1 className="text-2xl font-bold text-gray-900">Daily Design Suggestions</h1>
                <p className="text-gray-500">
                    Algorithm generated Top 19 Internet Trends & Top 6 User Requests.
                    Select variants to approve for production.
                </p>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Internet Trends Column */}
                <div className="bg-white rounded-lg shadow border border-gray-200 overflow-hidden">
                    <div className="bg-indigo-50 px-6 py-4 border-b border-indigo-100 flex justify-between items-center">
                        <h2 className="text-lg font-semibold text-indigo-900 flex items-center">
                            <span className="mr-2">🌐</span> Internet Trends
                        </h2>
                        <span className="text-xs font-medium bg-indigo-200 text-indigo-800 px-2 py-1 rounded-full">
                            {internetSuggestions.length} / 19 Daily Limit
                        </span>
                    </div>
                    <div className="divide-y divide-gray-100">
                        {internetSuggestions.map((item) => (
                            <div
                                key={item.id}
                                className={`p-4 flex items-center justify-between hover:bg-gray-50 transition-colors ${selectedItems.has(item.id) ? 'bg-indigo-50/50' : ''}`}
                            >
                                <div className="flex items-center space-x-4">
                                    <div className="h-10 w-10 bg-gray-200 rounded flex items-center justify-center text-gray-400">
                                        <ImageIcon size={20} />
                                    </div>
                                    <div>
                                        <h3 className="text-sm font-medium text-gray-900">{item.title}</h3>
                                        <div className="flex flex-wrap gap-1 mt-1">
                                            {item.tags.map(tag => (
                                                <span key={tag} className="text-[10px] text-gray-500 bg-gray-100 px-1.5 rounded">{tag}</span>
                                            ))}
                                        </div>
                                        <span className="text-xs text-gray-400 mt-1 block">Source: {item.source}</span>
                                    </div>
                                </div>
                                <button
                                    onClick={() => toggleSelection(item.id)}
                                    className={`p-2 rounded-full transition-colors ${selectedItems.has(item.id)
                                        ? 'bg-green-100 text-green-600'
                                        : 'bg-gray-100 text-gray-400 hover:bg-gray-200'}`}
                                >
                                    <Check size={18} />
                                </button>
                            </div>
                        ))}
                    </div>
                </div>

                {/* User Requests Column */}
                <div className="bg-white rounded-lg shadow border border-gray-200 overflow-hidden">
                    <div className="bg-purple-50 px-6 py-4 border-b border-purple-100 flex justify-between items-center">
                        <h2 className="text-lg font-semibold text-purple-900 flex items-center">
                            <span className="mr-2">👤</span> User Requests
                        </h2>
                        <span className="text-xs font-medium bg-purple-200 text-purple-800 px-2 py-1 rounded-full">
                            {userSuggestions.length} / 6 Daily Limit
                        </span>
                    </div>
                    {userSuggestions.length === 0 ? (
                        <div className="p-8 text-center text-gray-400 text-sm">
                            No user suggestions found for today.
                        </div>
                    ) : (
                        <div className="divide-y divide-gray-100">
                            {userSuggestions.map((item) => (
                                <div
                                    key={item.id}
                                    className={`p-4 flex items-center justify-between hover:bg-gray-50 transition-colors ${selectedItems.has(item.id) ? 'bg-purple-50/50' : ''}`}
                                >
                                    <div className="flex items-center space-x-4">
                                        <div className="h-10 w-10 bg-gray-200 rounded overflow-hidden flex-shrink-0">
                                            {item.fileUrl ? (
                                                <img src={item.fileUrl} alt="User design" className="h-full w-full object-cover" />
                                            ) : (
                                                <div className="h-full w-full flex items-center justify-center text-gray-400"><User size={20} /></div>
                                            )}
                                        </div>
                                        <div>
                                            <p className="text-sm font-medium text-gray-900 line-clamp-1">{item.description}</p>
                                            <p className="text-xs text-gray-500 mt-0.5">{item.userEmail}</p>
                                            <span className="text-[10px] text-gray-400 block mt-1">
                                                {new Date(item.createdAt?.seconds * 1000).toLocaleDateString()}
                                            </span>
                                        </div>
                                    </div>
                                    <button
                                        onClick={() => toggleSelection(item.id)}
                                        className={`p-2 rounded-full transition-colors ${selectedItems.has(item.id)
                                            ? 'bg-green-100 text-green-600'
                                            : 'bg-gray-100 text-gray-400 hover:bg-gray-200'}`}
                                    >
                                        <Check size={18} />
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {/* Action Bar */}
            {selectedItems.size > 0 && (
                <div className="fixed bottom-6 left-1/2 transform -translate-x-1/2 bg-black text-white px-8 py-4 rounded-full shadow-2xl flex items-center space-x-6 z-50">
                    <span className="font-medium">{selectedItems.size} styles selected</span>
                    <button className="bg-white text-black px-4 py-2 rounded-full text-sm font-bold hover:bg-gray-200 transition-colors">
                        Create Products
                    </button>
                </div>
            )}
        </div>
    );
};

export default AdminSuggestions;
