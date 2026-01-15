import React, { useState, useEffect } from 'react';
import { db } from '../../firebase';
import { collection, query, orderBy, getDocs } from 'firebase/firestore';

const AdminPOD = () => {
    const [designs, setDesigns] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchDesigns();
    }, []);

    const fetchDesigns = async () => {
        try {
            const q = query(collection(db, 'custom_designs'), orderBy('createdAt', 'desc'));
            const querySnapshot = await getDocs(q);
            const designList = querySnapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            }));
            setDesigns(designList);
        } catch (error) {
            console.error("Error fetching designs:", error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return <div className="p-8 text-center text-gray-500">Loading POD requests...</div>;
    }

    return (
        <div className="p-8 bg-gradient-to-br from-gray-50 to-gray-100 min-h-screen">
            <div className="max-w-7xl mx-auto">
                {/* Header Section */}
                <div className="mb-8">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl flex items-center justify-center shadow-lg">
                            <span className="text-2xl">🎨</span>
                        </div>
                        <div>
                            <h2 className="text-3xl font-extrabold text-gray-900">POD Requests</h2>
                            <p className="text-sm text-gray-500">Custom design submissions from customers</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-4 mt-4">
                        <div className="px-4 py-2 bg-white rounded-lg shadow-sm border border-gray-200">
                            <span className="text-sm font-semibold text-gray-700">Total Requests: </span>
                            <span className="text-sm font-bold text-purple-600">{designs.length}</span>
                        </div>
                    </div>
                </div>

                {/* Cards Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {designs.map((design) => (
                        <div
                            key={design.id}
                            className="group bg-white rounded-2xl shadow-md border border-gray-200 overflow-hidden hover:shadow-xl hover:scale-[1.02] transition-all duration-300"
                        >
                            {/* Image Section */}
                            <div className="relative bg-gradient-to-br from-gray-100 to-gray-200 overflow-hidden">
                                {design.imageData ? (
                                    <img
                                        src={design.imageData}
                                        alt="Design Request"
                                        className="w-full h-56 object-cover group-hover:scale-105 transition-transform duration-300"
                                    />
                                ) : (
                                    <div className="w-full h-56 flex flex-col items-center justify-center text-gray-400">
                                        <svg className="w-16 h-16 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                        </svg>
                                        <span className="text-sm font-medium">No Image Uploaded</span>
                                    </div>
                                )}
                                {/* Status Badge Overlay */}
                                <div className="absolute top-3 left-3">
                                    <span className="px-3 py-1.5 bg-gradient-to-r from-purple-500 to-pink-500 text-white text-xs font-bold rounded-full shadow-lg uppercase tracking-wide">
                                        {design.status || 'New'}
                                    </span>
                                </div>
                            </div>

                            {/* Content Section */}
                            <div className="p-6">
                                {/* Date */}
                                <div className="flex items-center gap-2 mb-3 text-xs text-gray-500">
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                    </svg>
                                    <span className="font-medium">
                                        {design.createdAt?.seconds
                                            ? new Date(design.createdAt.seconds * 1000).toLocaleDateString('en-US', {
                                                month: 'short',
                                                day: 'numeric',
                                                year: 'numeric'
                                            })
                                            : 'Just now'}
                                    </span>
                                </div>

                                {/* User Email */}
                                <div className="flex items-center gap-2 mb-3">
                                    <div className="w-8 h-8 bg-gradient-to-br from-indigo-400 to-purple-500 rounded-full flex items-center justify-center text-white text-xs font-bold">
                                        {design.userEmail?.[0]?.toUpperCase() || 'U'}
                                    </div>
                                    <h3 className="font-bold text-gray-900 truncate flex-1">
                                        {design.userEmail}
                                    </h3>
                                </div>

                                {/* Description */}
                                <div className="mb-4">
                                    <p className="text-sm text-gray-600 leading-relaxed line-clamp-3">
                                        {design.description}
                                    </p>
                                </div>

                                {/* Action Buttons */}
                                <div className="pt-4 border-t border-gray-100 flex gap-2">
                                    <a
                                        href={`mailto:${design.userEmail}`}
                                        className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-gradient-to-r from-indigo-500 to-purple-500 text-white text-sm font-semibold rounded-lg hover:from-indigo-600 hover:to-purple-600 transition-all shadow-md hover:shadow-lg"
                                    >
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                                        </svg>
                                        Contact
                                    </a>
                                    {design.imageData && (
                                        <button
                                            onClick={() => {
                                                const win = window.open();
                                                win.document.write(`<img src="${design.imageData}" style="max-width:100%;" />`);
                                            }}
                                            className="flex items-center justify-center gap-2 px-4 py-2.5 bg-gray-100 text-gray-700 text-sm font-semibold rounded-lg hover:bg-gray-200 transition-all"
                                        >
                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                            </svg>
                                            View
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))}

                    {/* Empty State */}
                    {designs.length === 0 && (
                        <div className="col-span-full py-16 text-center bg-white rounded-2xl border-2 border-dashed border-gray-300">
                            <div className="flex flex-col items-center">
                                <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                                    <svg className="w-10 h-10 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                    </svg>
                                </div>
                                <p className="text-lg font-semibold text-gray-700 mb-1">No POD Requests Yet</p>
                                <p className="text-sm text-gray-500">Custom design submissions will appear here</p>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default AdminPOD;
