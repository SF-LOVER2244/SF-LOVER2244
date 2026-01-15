import { collection, getDocs, doc, updateDoc, deleteDoc, query, orderBy, getDoc } from "firebase/firestore";
import { db } from "../firebase";

export const adminService = {
    // User Management
    async getAllUsers() {
        try {
            const q = query(collection(db, "user_profiles"), orderBy("createdAt", "desc"));
            const snapshot = await getDocs(q);
            return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        } catch (error) {
            console.error("Error fetching users:", error);
            throw error;
        }
    },

    async updateUserRole(userId, newRole) {
        try {
            const userRef = doc(db, "user_profiles", userId);
            await updateDoc(userRef, { role: newRole });
            return { success: true };
        } catch (error) {
            console.error("Error updating user role:", error);
            throw error;
        }
    },

    // Order Management
    async getAllOrders() {
        try {
            const q = query(collection(db, "orders"), orderBy("createdAt", "desc"));
            const snapshot = await getDocs(q);
            return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        } catch (error) {
            // If collection doesn't exist yet, return empty array
            return [];
        }
    },

    async updateOrderStatus(orderId, status) {
        try {
            const orderRef = doc(db, "orders", orderId);
            await updateDoc(orderRef, { status });
            return { success: true };
        } catch (error) {
            console.error("Error updating order status:", error);
            throw error;
        }
    },

    // Product Stats
    async getProductStats() {
        try {
            const snapshot = await getDocs(collection(db, "products"));
            const products = snapshot.docs.map(doc => doc.data());

            const totalProducts = products.length;
            const totalValue = products.reduce((sum, p) => sum + (p.price * (p.stock || 0)), 0);
            const categories = [...new Set(products.map(p => p.category))].length;

            return { totalProducts, totalValue, categories };
        } catch (error) {
            console.error("Error getting product stats:", error);
            return { totalProducts: 0, totalValue: 0, categories: 0 };
        }
    }
};
