import React, { useState, useEffect } from 'react';
import { db } from '../../firebase';
import { collection, addDoc, getDocs, deleteDoc, doc, serverTimestamp, query, orderBy } from 'firebase/firestore';
import { Sparkles, Trash2, Send } from 'lucide-react';

const AdminGratitude = () => {
    const [notes, setNotes] = useState([]);
    const [content, setContent] = useState('');
    const [type, setType] = useState('Poem'); // Poem or Slogan
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchNotes();
    }, []);

    const fetchNotes = async () => {
        try {
            const q = query(collection(db, 'gratitude_notes'), orderBy('createdAt', 'desc'));
            const snapshot = await getDocs(q);
            setNotes(snapshot.docs.map(d => ({ id: d.id, ...d.data() })));
        } catch (error) {
            console.error("Error fetching notes:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!content.trim()) return;

        try {
            await addDoc(collection(db, 'gratitude_notes'), {
                content,
                type,
                createdAt: serverTimestamp()
            });
            setContent('');
            fetchNotes();
            alert("Gratitude note added to rotation!");
        } catch (error) {
            console.error("Error adding note:", error);
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm("Delete this note?")) {
            await deleteDoc(doc(db, 'gratitude_notes', id));
            fetchNotes();
        }
    };

    return (
        <div className="p-8">
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-3xl font-serif font-bold text-gray-900 flex items-center">
                        <Sparkles className="mr-3 text-yellow-500" /> Gratitude & Coupons
                    </h1>
                    <p className="text-gray-500 mt-2">Write poems or slogans. One will be randomly sent to customers after purchase.</p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                {/* Form */}
                <div className="bg-white p-8 rounded-2xl border border-gray-100 shadow-xl self-start">
                    <h2 className="text-lg font-bold mb-6">Write a New Note</h2>
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div>
                            <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Type</label>
                            <div className="flex space-x-4">
                                {['Poem', 'Slogan'].map(t => (
                                    <button
                                        key={t}
                                        type="button"
                                        onClick={() => setType(t)}
                                        className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${type === t ? 'bg-black text-white' : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
                                            }`}
                                    >
                                        {t}
                                    </button>
                                ))}
                            </div>
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Message Content</label>
                            <textarea
                                value={content}
                                onChange={(e) => setContent(e.target.value)}
                                className="w-full border-b focus:border-black outline-none py-2 bg-transparent resize-none h-32 italic font-serif text-lg"
                                placeholder={type === 'Poem' ? "Roses are red..." : "Stay stylish!"}
                                required
                            />
                        </div>
                        <button
                            type="submit"
                            className="w-full bg-black text-white py-4 rounded-xl font-bold uppercase tracking-widest hover:bg-gray-900 flex items-center justify-center gap-2"
                        >
                            <Send size={18} /> Add to Rotation
                        </button>
                    </form>
                </div>

                {/* List */}
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                    <div className="p-6 border-b border-gray-100">
                        <h2 className="text-lg font-bold">Active Notes ({notes.length})</h2>
                    </div>
                    {loading ? (
                        <div className="p-8 text-center text-gray-400">Loading...</div>
                    ) : notes.length === 0 ? (
                        <div className="p-12 text-center text-gray-400 italic">No notes created yet.</div>
                    ) : (
                        <div className="divide-y divide-gray-100 max-h-[600px] overflow-y-auto">
                            {notes.map(note => (
                                <div key={note.id} className="p-6 hover:bg-gray-50 transition-colors group">
                                    <div className="flex justify-between items-start">
                                        <div>
                                            <span className={`inline-block px-2 py-1 rounded text-[10px] font-bold uppercase tracking-widest mb-2 ${note.type === 'Poem' ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'
                                                }`}>
                                                {note.type}
                                            </span>
                                            <p className="text-gray-900 font-serif italic text-lg leading-relaxed whitespace-pre-line">
                                                "{note.content}"
                                            </p>
                                        </div>
                                        <button
                                            onClick={() => handleDelete(note.id)}
                                            className="text-gray-300 hover:text-red-500 transition-colors p-2"
                                        >
                                            <Trash2 size={18} />
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default AdminGratitude;
