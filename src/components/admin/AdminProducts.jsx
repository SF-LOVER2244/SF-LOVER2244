import React, { useState } from 'react';
import { useProducts } from '../../context/ProductContext';

const AdminProducts = () => {
    const { products, addProduct, deleteProduct, fetchProducts } = useProducts();
    const [showForm, setShowForm] = useState(false);
    const [formData, setFormData] = useState({
        name: '', category: '', price: '', image: '', stock: 10, description: '', sizes: []
    });

    const categories = ["Basic T-Shirts", "Graphic Tees", "Oversized Tees", "V-Neck Tees", "Premium Cotton"];
    const availableSizes = ["XS", "S", "M", "L", "XL", "XXL"];

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSizeChange = (size) => {
        setFormData(prev => {
            if (prev.sizes.includes(size)) {
                return { ...prev, sizes: prev.sizes.filter(s => s !== size) };
            } else {
                return { ...prev, sizes: [...prev.sizes, size] };
            }
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const res = await addProduct({
            ...formData,
            price: parseFloat(formData.price),
            stock: parseInt(formData.stock),
            sizes: formData.sizes.length > 0 ? formData.sizes : ["S", "M", "L"] // Default if none selected
        });
        if (res.success) {
            setFormData({ name: '', category: '', price: '', image: '', stock: 10, description: '', sizes: [] });
            setShowForm(false);
            alert("Product added!");
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm("Delete this product?")) {
            const res = await deleteProduct(id);
            if (res.success) alert("Product deleted");
        }
    };

    return (
        <div className="p-8">
            <div className="flex justify-between items-center mb-8">
                <h1 className="text-3xl font-serif font-bold text-gray-900">Products ({products.length})</h1>
                <button
                    onClick={() => setShowForm(!showForm)}
                    className="bg-black text-white px-6 py-3 rounded-full text-sm font-semibold hover:bg-gray-800 transition-colors shadow-lg"
                >
                    {showForm ? 'Cancel' : 'Add New Product'}
                </button>
            </div>

            {showForm && (
                <div className="bg-white p-8 rounded-2xl border border-gray-100 shadow-xl mb-12 animate-in fade-in slide-in-from-top-4 duration-300">
                    <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-4">
                            <div>
                                <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Product Name</label>
                                <input type="text" name="name" required value={formData.name} onChange={handleChange} className="w-full border-b focus:border-black outline-none py-2 bg-transparent" placeholder="Enter name..." />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Category</label>
                                <select name="category" required value={formData.category} onChange={handleChange} className="w-full border-b focus:border-black outline-none py-2 bg-transparent">
                                    <option value="">Select Category</option>
                                    {categories.map(c => <option key={c} value={c}>{c}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Price ($)</label>
                                <input type="number" name="price" required value={formData.price} onChange={handleChange} className="w-full border-b focus:border-black outline-none py-2 bg-transparent" placeholder="0.00" />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Available Sizes</label>
                                <div className="flex flex-wrap gap-2 mt-2">
                                    {availableSizes.map(size => (
                                        <button
                                            key={size}
                                            type="button"
                                            onClick={() => handleSizeChange(size)}
                                            className={`px-3 py-1 rounded text-xs font-bold border transition-colors ${formData.sizes.includes(size)
                                                    ? 'bg-black text-white border-black'
                                                    : 'bg-gray-50 text-gray-500 border-gray-200 hover:border-black'
                                                }`}
                                        >
                                            {size}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>
                        <div className="space-y-4">
                            <div>
                                <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Image URL</label>
                                <input type="url" name="image" required value={formData.image} onChange={handleChange} className="w-full border-b focus:border-black outline-none py-2 bg-transparent" placeholder="https://" />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Stock Level</label>
                                <input type="number" name="stock" required value={formData.stock} onChange={handleChange} className="w-full border-b focus:border-black outline-none py-2 bg-transparent" placeholder="10" />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Description</label>
                                <textarea name="description" value={formData.description} onChange={handleChange} className="w-full border-b focus:border-black outline-none py-2 bg-transparent resize-none h-24" placeholder="Brief description..." />
                            </div>
                        </div>
                        <div className="md:col-span-2 pt-4">
                            <button type="submit" className="w-full bg-black text-white py-4 rounded-xl font-bold uppercase tracking-widest hover:bg-gray-900">Save Product</button>
                        </div>
                    </form>
                </div>
            )}

            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                <table className="w-full text-left">
                    <thead className="bg-gray-50 border-b border-gray-100">
                        <tr>
                            <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-widest">Product</th>
                            <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-widest">Category</th>
                            <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-widest">Price</th>
                            <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-widest">Stock</th>
                            <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-widest text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {products.map((p) => (
                            <tr key={p.id} className="hover:bg-gray-50 transition-colors">
                                <td className="px-6 py-4">
                                    <div className="flex items-center space-x-4">
                                        <img src={p.image} className="w-12 h-12 rounded-lg object-cover" alt="" />
                                        <span className="font-medium text-gray-900">{p.name}</span>
                                    </div>
                                </td>
                                <td className="px-6 py-4 text-sm text-gray-500">{p.category}</td>
                                <td className="px-6 py-4 text-sm font-semibold">${p.price}</td>
                                <td className="px-6 py-4">
                                    <span className={`px-2 py-1 rounded text-xs font-bold ${p.stock < 5 ? 'bg-red-50 text-red-600' : 'bg-green-50 text-green-600'}`}>
                                        {p.stock || 0} in stock
                                    </span>
                                </td>
                                <td className="px-6 py-4 text-right">
                                    <button onClick={() => handleDelete(p.id)} className="text-red-400 hover:text-red-600 transition-colors text-sm font-bold uppercase tracking-widest">Delete</button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default AdminProducts;
