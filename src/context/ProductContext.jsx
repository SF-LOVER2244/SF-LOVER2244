import React, { createContext, useContext, useState, useEffect } from 'react';
import {
    collection,
    getDocs,
    addDoc,
    deleteDoc,
    doc,
    query,
    orderBy,
    serverTimestamp
} from 'firebase/firestore';
import { db } from '../firebase';

const ProductContext = createContext();

export const useProducts = () => useContext(ProductContext);

export const ProductProvider = ({ children }) => {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);

    // Fetch products from Firestore
    const fetchProducts = async () => {
        setLoading(true);
        try {
            const q = query(collection(db, 'products'), orderBy('createdAt', 'desc'));
            const querySnapshot = await getDocs(q);
            const productsData = querySnapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            }));
            setProducts(productsData);
        } catch (error) {
            console.error('Error fetching products:', error);
        } finally {
            setLoading(false);
        }
    };

    // Add product via Firestore
    const addProduct = async (newProduct) => {
        try {
            const docRef = await addDoc(collection(db, 'products'), {
                ...newProduct,
                createdAt: serverTimestamp()
            });

            const addedProduct = {
                id: docRef.id,
                ...newProduct,
                createdAt: new Date().toISOString() // Local approximation for immediate update
            };

            // Update local state
            setProducts(prev => [addedProduct, ...prev]);
            return { success: true, data: addedProduct };
        } catch (error) {
            console.error('Error adding product:', error);
            return { success: false, error: error.message };
        }
    };

    // Delete product via Firestore
    const deleteProduct = async (id) => {
        try {
            await deleteDoc(doc(db, 'products', id));
            setProducts(prev => prev.filter(p => p.id !== id));
            return { success: true };
        } catch (error) {
            console.error('Error deleting product:', error);
            return { success: false, error: error.message };
        }
    };

    // Initial fetch
    useEffect(() => {
        fetchProducts();
    }, []);

    return (
        <ProductContext.Provider value={{ products, addProduct, deleteProduct, loading, fetchProducts }}>
            {children}
        </ProductContext.Provider>
    );
};
